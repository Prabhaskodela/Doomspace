# Doom Space

A shared digital workspace for class communities to chat, organize subjects, share resources, and learn together.

## Preview

<!-- Add your screenshot at assets/doomspace-preview.png -->
<img width="2534" height="1328" alt="image" src="https://github.com/user-attachments/assets/9541022b-14ee-4be6-bd3e-fcd658bb6d2c" />
<img width="2538" height="1324" alt="image" src="https://github.com/user-attachments/assets/2f7b11b9-646a-40e5-ad5d-150180a8cd7b" />



**Live app:** https://doomspace.vercel.app/

## Features

- **Workspaces:** Create class spaces, invite members, and manage roles.
- **Channels:** Organize conversations by semester and subject, with general chat.
- **Real-time chat:** Messages, replies, reactions, GIFs, typing indicators, and presence.
- **Files and Memories:** Share PDFs and images, and keep a shared photo gallery.
- **Ask AI:** Optional local study assistant powered by Ollama.
- **Spirit AI:** Optional Gemini assistant for study, coding, and writing, integrated into the workspace.
- **PWA and Android:** Installable web app and a Capacitor-based Android app.

## Technology

- HTML, CSS, and JavaScript (ES modules)
- Supabase Auth, PostgreSQL, Storage, Realtime, and Row Level Security
- Ollama for local AI; Gemini through a Supabase Edge Function for Spirit AI
- Capacitor 8 for Android

## Run locally

**Requirements:** Python 3 and a Supabase project.

```bash
git clone https://github.com/Prabhaskodela/Doomspace.git
cd Doomspace
```

1. Set your Supabase project URL and publishable/anon key in `config.js`.
2. For a new database, run `supabase/schema.sql`. For an existing database, apply only the missing scripts in `supabase/updates/` in order.
3. Start a local server:

```bash
python -m http.server 8790
```

Open http://localhost:8790.

## Optional AI setup

### Ask AI (Ollama)

Install Ollama, then pull the default model:

```bash
ollama pull qwen3.5:4b
```

Keep Ollama running locally and configure its URL and model in the app's AI settings.

### Spirit AI (Gemini)

Spirit AI needs the `supabase/functions/spirit-ai/` Edge Function and the database update `supabase/updates/006-spirit-ai-settings.sql`. Configure the function secrets:

- `SUPABASE_URL`
- `SUPABASE_ANON_KEY` (or `SUPABASE_PUBLISHABLE_KEY`)
- `SUPABASE_SERVICE_ROLE_KEY` (server-side only)
- `SPIRIT_AI_ENCRYPTION_KEY` (base64-encoded random 32-byte key)

Each user adds their own Gemini API key in **Spirit AI → Settings**. Never commit API keys or server secrets. See the development guide for deployment details.

## Android

The Capacitor Android project is in `mobile/`. For requirements and setup, see [mobile/README.md](mobile/README.md).

Build a debug APK from the `mobile/` directory:

```bash
npm ci
npm run build:debug
```

## Project documentation

- [Development guide](docs/DEVELOPMENT.md)
- [Project structure](docs/PROJECT_STRUCTURE.md)
- [Android setup](mobile/README.md)
- [Supabase schema](supabase/schema.sql)
- [Database updates](supabase/updates/)

## Security

- Keep service-role keys, Gemini keys, OAuth secrets, and signing keys out of browser code and Git.
- Protect database and file access with Supabase RLS and Storage policies.
- Apply database updates deliberately; code-only changes should not modify the database.
- Avoid uploading confidential material to AI providers unless you accept their data-handling terms.

## Links

- **Live app:** https://doomspace.vercel.app/
- **Repository:** https://github.com/Prabhaskodela/Doomspace
