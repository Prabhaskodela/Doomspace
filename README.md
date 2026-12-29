# Doom Space

A shared workspace for class communities to chat, organise subjects, share resources and learn together.

## Preview

<img width="100%" alt="Doom Space preview" src="https://github.com/user-attachments/assets/9541022b-14ee-4be6-bd3e-fcd658bb6d2c" />

**Live:** https://doomspace.vercel.app/

## Features

- Workspaces, semester channels, roles and invitations.
- Real-time chat, replies, reactions, files and shared memories.
- **Ask AI + Spirit AI:** one remembered provider preference across all AI features.
- Installable web app and Android app.

## AI providers

Choose **Groq**, **Gemini**, or **Smart Auto** in **Spirit AI → Settings**.

- **Smart Auto (recommended):** Groq is primary; Gemini is the secondary fallback when Groq is temporarily unavailable. Image and scanned-PDF requests use Gemini.
- **Groq:** fast text chat and text-based PDF summaries.
- **Gemini:** text, images and scanned PDFs (attachments up to 4 MB).

You can save both API keys. They are encrypted separately on the server and are never returned to the browser. Your selection is remembered per user, and every AI answer identifies the provider that replied. Manual provider choices are never silently changed.

Create keys: [Groq Console](https://console.groq.com/keys) · [Google AI Studio](https://aistudio.google.com/app/apikey).

The Supabase `spirit-ai` Edge Function needs `SUPABASE_URL`, `SUPABASE_ANON_KEY` (or `SUPABASE_PUBLISHABLE_KEY`), `SUPABASE_SERVICE_ROLE_KEY` and `SPIRIT_AI_ENCRYPTION_KEY`. Existing installations need database update `supabase/updates/010-groq-ai-provider.sql`; fresh installs use `supabase/schema.sql`.

## Run locally

Requirements: Python 3 and a Supabase project.

```bash
git clone https://github.com/Prabhaskodela/Doomspace.git
cd Doomspace
python -m http.server 8790
```

Set the Supabase URL and publishable/anon key in `config.js` first, then open http://localhost:8790.

## Android

See [mobile/README.md](mobile/README.md). From `mobile/`:

```bash
npm ci
npm run build:debug
```

## Documentation

- [Development](docs/DEVELOPMENT.md)
- [Project structure](docs/PROJECT_STRUCTURE.md)
- [Android](mobile/README.md)
- [Database schema and updates](supabase/)
