import { SUPABASE_URL, SUPABASE_ANON_KEY } from "./config.js";

export const SPIRIT_AI_MAX_FILE_BYTES = 4 * 1024 * 1024;
const SPIRIT_AI_FILE_TYPES = new Set(["application/pdf", "image/png", "image/jpeg", "image/webp"]);

export function spiritAiMimeType(file) {
  const declared = String(file?.type || "").toLowerCase().split(";")[0].trim();
  if (SPIRIT_AI_FILE_TYPES.has(declared)) return declared;
  if (declared && declared !== "application/octet-stream") return "";
  const extension = String(file?.name || "").toLowerCase().split(".").pop();
  return ({ pdf: "application/pdf", png: "image/png", jpg: "image/jpeg", jpeg: "image/jpeg", webp: "image/webp" })[extension] || "";
}

function readFileAsBase64(file, onProgress) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onprogress = (event) => { if (event.lengthComputable) onProgress?.(event.loaded / event.total); };
    reader.onerror = () => reject(new Error("Spirit AI couldn't read this file. Try choosing it again."));
    reader.onabort = () => reject(new Error("File reading was interrupted. Try again."));
    reader.onload = () => {
      const result = String(reader.result || "");
      const comma = result.indexOf(",");
      if (comma < 0) return reject(new Error("Spirit AI couldn't prepare this file. Try again."));
      resolve(result.slice(comma + 1));
    };
    reader.readAsDataURL(file);
  });
}

function postWithProgress(url, accessToken, payload, signal, onProgress) {
  return new Promise((resolve, reject) => {
    const request = new XMLHttpRequest();
    let settled = false;
    const finish = (callback, value) => {
      if (settled) return;
      settled = true;
      signal?.removeEventListener("abort", onAbort);
      callback(value);
    };
    const onAbort = () => { request.abort(); finish(reject, new Error("Spirit AI request was cancelled.")); };
    if (signal?.aborted) return onAbort();
    request.open("POST", url);
    request.setRequestHeader("Authorization", "Bearer " + accessToken);
    request.setRequestHeader("apikey", SUPABASE_ANON_KEY);
    request.setRequestHeader("Content-Type", "application/json");
    request.upload.onprogress = (event) => { if (event.lengthComputable) onProgress?.({ stage: "uploading", percent: Math.round(event.loaded / event.total * 100) }); };
    request.upload.onload = () => onProgress?.({ stage: "processing", percent: 100 });
    request.onerror = () => finish(reject, new Error("Couldn't reach Spirit AI. Check your connection and try again."));
    request.onabort = () => finish(reject, new Error("Spirit AI request was cancelled."));
    request.onload = () => {
      let body = {};
      try { body = JSON.parse(request.responseText || "{}"); } catch {}
      if (request.status < 200 || request.status >= 300) {
        if (request.status === 429) return finish(reject, new Error(body.error || "Spirit AI's usage limit has been reached. Try again later."));
        if (request.status === 409) return finish(reject, new Error(body.error || "Add your Gemini API key in Spirit AI settings first."));
        return finish(reject, new Error(body.error || "Spirit AI couldn't answer right now."));
      }
      finish(resolve, body);
    };
    signal?.addEventListener("abort", onAbort, { once: true });
    try { request.send(JSON.stringify(payload)); }
    catch { finish(reject, new Error("Couldn't send the request. Check your connection and try again.")); }
  });
}

export async function spiritAiRequest(client, payload, { signal, onProgress } = {}) {
  if (!client) throw new Error("Spirit AI isn't connected to this project yet.");
  const { data, error } = await client.auth.getSession();
  if (error || !data.session?.access_token) throw new Error("Sign in again to use Spirit AI.");
  const files = Array.isArray(payload.files) && payload.files.length ? payload.files.slice(0, 3) : payload.file ? [payload.file] : [];
  let attachments = payload.attachment ? [payload.attachment] : [];
  if (files.length) {
    const totalBytes = files.reduce((sum, file) => sum + (Number(file.size) || 0), 0);
    if (files.length > 3 || totalBytes > SPIRIT_AI_MAX_FILE_BYTES) throw new Error("Attach up to 3 files with a combined size under 4 MB.");
    onProgress?.({ stage: "preparing", percent: 0 });
    for (const file of files) {
      const mime = spiritAiMimeType(file);
      if (!mime) throw new Error("Attach only PDF, PNG, JPEG, or WebP files.");
      if (!file.size || file.size > SPIRIT_AI_MAX_FILE_BYTES) throw new Error("Each attachment must be between 1 byte and 4 MB.");
      const encoded = await readFileAsBase64(file, (percent) => onProgress?.({ stage: "preparing", percent: Math.round(percent * 100) }));
      attachments.push({ name: file.name, mime, data: encoded });
    }
  }
  const { file, files: ignoredFiles, ...requestPayload } = payload;
  const request = () => postWithProgress(
    SUPABASE_URL + "/functions/v1/spirit-ai",
    data.session.access_token,
    { ...requestPayload, attachment: attachments[0] || null, ...(attachments.length > 1 ? { attachments } : {}) },
    signal,
    attachments.length ? onProgress : undefined,
  );
  try { return await request(); }
  catch (error) {
    if (signal?.aborted || !String(error?.message || "").includes("reach Spirit AI")) throw error;
    return request(); // one safe retry; the UI keeps the same pending message pair
  }
}

export async function askSpiritAi(client, { workspaceId, prompt, history = [], file = null, files = [], approvedMemories = [], provider = "auto", signal, onProgress }) {
  const result = await spiritAiRequest(client, { action: "chat", workspaceId, prompt, history, file, files, approvedMemories, provider }, { signal, onProgress });
  if (typeof result.text !== "string" || !result.text.trim()) throw new Error("Spirit AI returned an empty answer. Please try again.");
  return result;
}

export async function getSpiritAiSettings(client) {
  return spiritAiRequest(client, { action: "settings:get" });
}

export async function saveSpiritAiSettings(client, provider, apiKey) {
  return spiritAiRequest(client, { action: "settings:save", provider, apiKey });
}

export async function setSpiritAiProvider(client, provider) {
  return spiritAiRequest(client, { action: "settings:provider", provider });
}

export async function removeSpiritAiKey(client, provider) {
  return spiritAiRequest(client, { action: "settings:delete", provider });
}
