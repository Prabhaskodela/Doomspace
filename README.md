# Doomspace

**Think. Organize. Create. Connect.**

Doomspace is a personal AI-powered workspace that brings conversations, knowledge, everyday planning and collaboration together.

## Preview

<img width="100%" alt="Doomspace app preview" src="https://github.com/user-attachments/assets/9541022b-14ee-4be6-bd3e-fcd658bb6d2c" />

[Open Doomspace on GitHub Pages](https://prabhaskodela.github.io/Doomspace/)

## What it includes

- **AI Assistant** — one assistant powered by Groq and Gemini, with Smart Auto routing.
- **Workspaces** — create or join spaces, organize channels and collaborate.
- **Workbench** — capture tasks, manage priorities and track due dates.
- **Knowledge** — keep private notes alongside shared workspace files and memories.
- **Connect** — follow conversations and activity across channels.
- **Schedule** — maintain a personal weekly timetable.
- **Quick actions** — press `Ctrl+K` or `⌘K` to jump between destinations and channels.

Tasks, notes, agenda items and the weekly timetable are cached locally for fast, offline-friendly access and synced to a private, owner-only Supabase record across devices. Shared workspace content and AI settings also use Supabase. Personal-data sync is eventual (on open, after edits and when connectivity returns), not live real-time sync.

## Technology

HTML, CSS and JavaScript · Supabase · Groq · Google Gemini · Capacitor · GitHub Actions

## Run locally

1. Clone this repository:
   ```bash
   git clone https://github.com/Prabhaskodela/Doomspace.git
   cd Doomspace
   ```
2. Add your Supabase project URL and public anon/publishable key to `config.js`.
3. Start a local server:
   ```bash
   python -m http.server 8790
   ```
4. Open [http://localhost:8790](http://localhost:8790).

Never put a Supabase service-role key in client-side code.

## AI setup

Configure the `spirit-ai` Supabase Edge Function and its server-side provider secrets. Users can select Groq, Gemini or Smart Auto from AI settings. Provider free-tier limits and model availability can change.

## Validation

The repository includes a GitHub Actions workflow for static app validation.
