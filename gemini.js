const PDFJS = "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/4.10.38/pdf.min.mjs";
const PDFJS_WORKER = "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/4.10.38/pdf.worker.min.mjs";
const MAX_SCANNED_PAGES = 4;
/* ---------- Markdown (model output is escaped before any formatting is applied) ---------- */

const escapeHtml = (text) => text.replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char]);

function inline(text) {
  return text.split(/(`[^`\n]+`)/).map((part, index) => index % 2
    ? `<code>${escapeHtml(part.slice(1, -1))}</code>`
    : escapeHtml(part).replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>").replace(/(^|[\s(])\*(\S(?:.*?\S)?)\*(?=[\s).,:;!?]|$)/g, "$1<em>$2</em>"),
  ).join("");
}

export function markdown(source) {
  const html = [];
  let list = null;
  let table = false;
  let code = null;
  const closeBlocks = () => {
    if (list) html.push(`</${list}>`);
    if (table) html.push("</table>");
    list = null;
    table = false;
  };
  for (const line of source.replace(/\r/g, "").split("\n")) {
    if (code) {
      if (/^\s*```/.test(line)) {
        html.push(`<pre><code>${escapeHtml(code.join("\n"))}</code></pre>`);
        code = null;
      } else code.push(line);
      continue;
    }
    if (/^\s*```/.test(line)) {
      closeBlocks();
      code = [];
      continue;
    }
    const row = line.match(/^\s*\|(.*)\|\s*$/);
    const heading = line.match(/^\s*#{1,6}\s+(.*)$/);
    const bullet = line.match(/^\s*[-*•]\s+(.*)$/);
    const numbered = line.match(/^\s*\d+[.)]\s+(.*)$/);
    if (row) {
      if (/^[\s|:-]+$/.test(row[1])) continue; // the |---|---| line under a table header
      if (!table) {
        closeBlocks();
        html.push("<table>");
        table = true;
      }
      html.push(`<tr>${row[1].split("|").map((cell) => `<td>${inline(cell.trim())}</td>`).join("")}</tr>`);
    } else if (heading) {
      closeBlocks();
      html.push(`<h4>${inline(heading[1])}</h4>`);
    } else if (bullet || numbered) {
      const type = bullet ? "ul" : "ol";
      if (list !== type) {
        closeBlocks();
        html.push(`<${type}>`);
        list = type;
      }
      html.push(`<li>${inline((bullet || numbered)[1])}</li>`);
    } else if (line.trim()) {
      closeBlocks();
      html.push(`<p>${inline(line.trim())}</p>`);
    } else if (!table) closeBlocks(); // models often leave blank lines between table rows
  }
  if (code) html.push(`<pre><code>${escapeHtml(code.join("\n"))}</code></pre>`); // still streaming in
  closeBlocks();
  return html.join("");
}


/* ---------- Reading files ---------- */

let pdfjsPromise;
function loadPdfJs() {
  pdfjsPromise ||= import(PDFJS).then((pdfjs) => {
    pdfjs.GlobalWorkerOptions.workerSrc = PDFJS_WORKER;
    return pdfjs;
  });
  return pdfjsPromise;
}

function toBase64(source, width, height) {
  const scale = Math.min(1, MAX_IMAGE_EDGE / Math.max(width, height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(width * scale));
  canvas.height = Math.max(1, Math.round(height * scale));
  const context = canvas.getContext("2d");
  context.fillStyle = "#fff"; // transparent PNGs would otherwise turn black as JPEG
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.drawImage(source, 0, 0, canvas.width, canvas.height);
  return canvas.toDataURL("image/jpeg", 0.9).split(",")[1];
}

async function readPdf(file) {
  const pdfjs = await loadPdfJs();
  const pdf = await pdfjs.getDocument({ data: new Uint8Array(await file.arrayBuffer()) }).promise;
  const pages = [];
  for (let number = 1; number <= pdf.numPages; number += 1) {
    const content = await (await pdf.getPage(number)).getTextContent();
    pages.push(content.items.map((part) => (part.str || "") + (part.hasEOL ? "\n" : " ")).join("").replace(/[ \t]+/g, " ").trim());
  }
  const text = pages.join("\n\n").trim();
  if (text.replace(/\s/g, "").length >= 40 * Math.min(pdf.numPages, 3)) return { text };
  // No text layer (a scanned PDF), so the vision model reads the first pages as images instead.
  const images = [];
  for (let number = 1; number <= Math.min(pdf.numPages, MAX_SCANNED_PAGES); number += 1) {
    const page = await pdf.getPage(number);
    const base = page.getViewport({ scale: 1 });
    const viewport = page.getViewport({ scale: Math.min(2, MAX_IMAGE_EDGE / Math.max(base.width, base.height)) });
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(viewport.width);
    canvas.height = Math.round(viewport.height);
    await page.render({ canvasContext: canvas.getContext("2d"), viewport }).promise;
    images.push(toBase64(canvas, canvas.width, canvas.height));
  }
  return { images };
}

async function readImage(file) {
  const bitmap = await createImageBitmap(file);
  const image = toBase64(bitmap, bitmap.width, bitmap.height);
  bitmap.close();
  return { images: [image] };
}


import { spiritAiRequest } from "./spirit-ai.js?v=20261229-groq-provider-final";

export async function readForAi(file) { return file.type === "application/pdf" ? readPdf(file) : readImage(file); }

function splitText(text, size = 14000) {
  const parts = []; let rest = text.trim();
  while (rest.length > size) { let cut = rest.lastIndexOf("\n", size); if (cut < size * 0.6) cut = rest.lastIndexOf(" ", size); if (cut < size * 0.6) cut = size; parts.push(rest.slice(0, cut).trim()); rest = rest.slice(cut).trim(); }
  if (rest) parts.push(rest); return parts;
}

async function generate(client, workspaceId, prompt, signal, provider = "gemini") {
  const result = await spiritAiRequest(client, { action: "workspace:summarize", workspaceId, prompt, provider }, { signal });
  if (!result.text?.trim()) throw new Error(provider + " returned an empty summary. Try again."); return result.text.trim();
}

export async function askGemini(client, options) {
  const history = (options.history || []).map((item) => ({ role: item.role === "assistant" ? "model" : item.role, text: item.text }));
  const result = await spiritAiRequest(client, { action: "workspace:chat", workspaceId: options.workspaceId, prompt: options.prompt, history, file: options.file || null, provider: options.provider || "gemini" });
  if (!result.text?.trim()) throw new Error("Gemini returned an empty answer. Please try again."); return result.text.trim();
}

export async function summarizeFile(file, options) {
  const client = options.client, workspaceId = options.workspaceId, signal = options.signal;
  options.onStatus?.("Reading the file…");
  const provider = options.provider || "gemini";
  if (file.type !== "application/pdf") {
    if (provider === "groq") throw new Error("Groq text models cannot analyze images. Select Gemini for image summaries.");
    if (!["image/png", "image/jpeg", "image/webp"].includes(file.type)) throw new Error("Gemini supports PDF, PNG, JPEG and WebP files.");
    options.onStatus?.("Sending image to Gemini…");
    const result = await spiritAiRequest(client, { action: "workspace:summarize", workspaceId, prompt: "Summarise this study image named " + file.name + ". Use an In short section, key points and important definitions or code. Explain visible code when present; do not guess unreadable content.", file }, { signal });
    if (!result.text?.trim()) throw new Error("Gemini returned an empty summary. Try again.");
    return result.text.trim();
  }
  const parsed = await readPdf(file);
  if (!parsed.text) {
    if (provider === "groq") throw new Error("This scanned PDF needs image understanding. Select Gemini to summarize it.");
    if (file.size > 4 * 1024 * 1024) throw new Error("This scanned PDF is over Gemini’s 4 MB attachment limit. Compress it or upload a smaller copy.");
    options.onStatus?.("Reading scanned PDF with Gemini…");
    const result = await spiritAiRequest(client, { action: "workspace:summarize", workspaceId, prompt: "Read this scanned PDF named " + file.name + " and create clear study notes with an In short section, 4–8 key points, and important definitions or code.", file }, { signal });
    if (!result.text?.trim()) throw new Error("Gemini returned an empty summary. Try again."); return result.text.trim();
  }
  const parts = splitText(parsed.text);
  if (parts.length === 1) return generate(client, workspaceId, "Summarise " + file.name + " using **In short:** (2–3 sentences), #### Key points (4–8 bullets), and #### Worth remembering (definitions, rules, commands or code patterns).\n\n" + parts[0], signal, provider);
  const notes = [];
  for (let i = 0; i < Math.min(parts.length, 8); i += 1) {
    options.onStatus?.("Summarising section " + (i + 1) + " of " + parts.length + "…");
    notes.push((await generate(client, workspaceId, "Create accurate study notes for part " + (i + 1) + " of " + parts.length + " of " + file.name + ". Preserve order; include key ideas, definitions, rules and code. Do not invent details.\n\n" + parts[i], signal, provider)).slice(0, 1200));
  }
  options.onStatus?.("Combining all sections into one summary…");
  return generate(client, workspaceId, "Combine these notes into one coherent summary of " + file.name + ". Remove repetition and preserve key facts and original order. Use **In short:**, #### Key points and #### Worth remembering.\n\n" + notes.map((note, i) => "Section " + (i + 1) + ":\n" + note).join("\n\n"), signal, provider) + (parts.length > 8 ? "\n\n*This summary covers the first 8 sections of " + parts.length + ".*" : "");
}