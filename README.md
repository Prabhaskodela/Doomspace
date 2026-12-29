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
- **Ask AI and Spirit AI:** One shared AI engine with user-selectable Gemini or Groq for study help, coding, conversation, and summaries.
- **PWA and Android:** Installable web app and a Capacitor-based Android app.

## Technology

- HTML, CSS, and JavaScript (ES modules)
- Supabase Auth, PostgreSQL, Storage, Realtime, and Row Level Security
- Gemini and Groq APIs through a secure Supabase Edge Function for every AI feature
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

## AI provider setup

Ask AI, Spirit AI, and study summaries share one selected provider per user. Users can save both keys and switch between Gemini and Groq in **Doom Space → Spirit AI → Settings**.

- Get a Gemini key from [Google AI Studio](https://aistudio.google.com/app/apikey).
- Get a Groq key from [Groq Console](https://console.groq.com/keys).
- Keys are encrypted server-side and reused by all AI features.

The Supabase `spirit-ai` Edge Function requires `SUPABASE_URL`, `SUPABASE_ANON_KEY` (or `SUPABASE_PUBLISHABLE_KEY`), `SUPABASE_SERVICE_ROLE_KEY`, and `SPIRIT_AI_ENCRYPTION_KEY` secrets. Existing installations must apply `supabase/updates/010-groq-ai-provider.sql`. Fresh installations use `supabase/schema.sql`.

Gemini supports text, images, and scanned PDFs (direct attachments up to 4 MB). Groq currently supports text chat and text-based PDF summaries; use Gemini for image understanding. Provider quotas and billing terms are set by each provider.

Never commit API keys or server secrets. See the development guide for deployment details.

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


### AI providers
Spirit AI, Ask AI and study summaries share one selected provider. Users can save both a Gemini key and a Groq key in **Spirit AI → Settings**, then switch between them. Keys are encrypted server-side in Supabase. Gemini supports image and scanned-PDF understanding; Groq currently handles text chat and text-based PDF summaries.
