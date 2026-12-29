# Doom Space

**A collaborative digital workspace for class communities.**

Doom Space brings classroom communication, subject-based organisation, shared resources and AI-assisted learning into one place. It is designed to help students and workspace administrators keep everyday academic collaboration organised without juggling multiple tools.

<p align="center">
  <a href="https://doomspace.vercel.app/"><strong>Open the live app →</strong></a>
</p>

## Preview

<!-- Replace this image with an updated product screenshot when available. -->
<img width="100%" alt="Doom Space application preview" src="https://github.com/user-attachments/assets/9541022b-14ee-4be6-bd3e-fcd658bb6d2c" />

## What you can do with Doom Space

### Workspaces and class organisation
- Create and join shared workspaces for a class, squad or community.
- Organise learning spaces with semesters and subject-specific channels.
- Invite members and manage workspace access.
- Use workspace administration tools to manage members and the learning environment.

### Communication and collaboration
- Chat in dedicated channels instead of mixing every discussion into one feed.
- Reply to messages and use reactions to keep conversations easy to follow.
- Share files and learning resources with the relevant class or subject.
- Keep discussions and shared context together inside the workspace.

### Ask AI and Spirit AI
- Use the integrated AI assistant for study questions, explanations, coding help and general learning support.
- Choose **Groq**, **Gemini** or **Smart Auto** in Spirit AI settings.
- Smart Auto uses Groq as the primary provider and can fall back to Gemini for supported temporary failures.
- Gemini supports image-based questions and scanned-PDF workflows; text-based requests can use Groq.
- See which provider handled a response. Manual provider choices are not silently switched.
- Save provider preferences and configure separate API keys for supported providers.

### Personalisation and access
- Use the responsive interface on desktop and mobile-sized screens.
- Install the web app as a Progressive Web App (PWA) on supported devices.
- Use the Android app package built with Capacitor.
- Sign in with supported Google authentication flows.

## Technology

| Area | Technologies |
| --- | --- |
| Web interface | HTML, CSS and JavaScript |
| Backend services | Supabase |
| Data and authentication | Supabase Postgres and Supabase Auth |
| Server-side AI integration | Supabase Edge Functions |
| AI providers | Groq and Google Gemini |
| Android packaging | Capacitor and Android |
| Hosting | Vercel and GitHub Pages |
| Automation | GitHub Actions |

Doom Space is intentionally static-first: the main web application is served from the repository root. This keeps the web app, PWA paths and Android web bundle aligned without requiring a separate frontend build step.

## Getting started

### Requirements
- Python 3 (for the local static server)
- A Supabase project
- A modern browser

### Run the web app locally

1. Clone the repository:

   ```bash
   git clone https://github.com/Prabhaskodela/Doomspace.git
   cd Doomspace
   ```

2. Open `config.js` and set your Supabase project URL and public anon/publishable key. These are browser-safe values. **Never put a Supabase service-role key in client-side code.**

3. Start a local server from the repository root:

   ```bash
   python -m http.server 8790
   ```

4. Open [http://localhost:8790](http://localhost:8790).

For additional development notes and validation commands, see [Development](docs/DEVELOPMENT.md).

## AI provider setup

To use Spirit AI, configure the Supabase `spirit-ai` Edge Function and the required server-side environment variables:

- `SUPABASE_URL`
- `SUPABASE_ANON_KEY` or `SUPABASE_PUBLISHABLE_KEY`
- `SUPABASE_SERVICE_ROLE_KEY`
- `SPIRIT_AI_ENCRYPTION_KEY`

Add provider API keys through the app's AI settings. Do not commit provider keys or server secrets to the repository. User-provided provider keys are stored separately and encrypted server-side.

Get provider keys from:
- [Groq Console](https://console.groq.com/keys)
- [Google AI Studio](https://aistudio.google.com/app/apikey)

For database setup, use the canonical schema in `supabase/schema.sql`. Existing projects may need the relevant numbered SQL updates in `supabase/updates/`; review which updates have already been applied before running anything. Committing a SQL file does not apply it to a live database.

## Android app

The Android project is in `mobile/` and uses Capacitor to package the web application. Requirements and build instructions are documented in [mobile/README.md](mobile/README.md).

To build a debug APK:

```bash
cd mobile
npm ci
npm run build:debug
```

A debug APK is for testing and sideloading. A store release requires an appropriately signed release build.

## Project structure

```text
Doomspace/
├── index.html              # Web app entry point
├── app.js                  # Main application logic
├── app.css                 # Main interface styles
├── config.js               # Public Supabase configuration
├── assets/                 # Logos, icons and visual assets
├── supabase/               # Database schema, SQL updates and Edge Functions
├── mobile/                 # Capacitor and Android project
├── docs/                   # Development and architecture notes
├── scripts/                # Validation and maintenance scripts
├── .github/workflows/      # CI workflows
├── manifest.json           # PWA metadata
└── sw.js                   # Service worker
```

See [Project structure](docs/PROJECT_STRUCTURE.md) for more detail.

## Quality checks

Before submitting a change, run the repository validation script:

```bash
node scripts/validate.mjs
```

If you change the web runtime, check the Android web bundle as well:

```bash
cd mobile
npm ci
npm run build:web
```

## Contributing

Issues and pull requests are welcome. For a useful contribution:

1. Describe the problem or improvement clearly.
2. Keep changes focused and preserve existing workspace, authentication and deployment behaviour.
3. Run the relevant validation checks.
4. Include screenshots for user-interface changes when possible.

See [CONTRIBUTING.md](CONTRIBUTING.md) and the [issue templates](.github/ISSUE_TEMPLATE/) before opening a contribution.

## Links

- **Live application:** https://doomspace.vercel.app/
- **Source code:** https://github.com/Prabhaskodela/Doomspace
- **Development guide:** [docs/DEVELOPMENT.md](docs/DEVELOPMENT.md)
- **Architecture and structure:** [docs/PROJECT_STRUCTURE.md](docs/PROJECT_STRUCTURE.md)
- **Android build guide:** [mobile/README.md](mobile/README.md)
