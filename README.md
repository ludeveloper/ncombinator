# Nur Combinator Local

Local-first stage-based co-founder/project platform for Risale-i Nur and Islamic projects.

## Prerequisites

- **Docker Desktop** (Must be running)
- **Node.js 20+**
- **Supabase CLI** (Install via `brew install supabase/tap/supabase` or `npm install -g supabase`)

## Quick Start

1. **Install Dependencies**
   ```bash
   npm install
   ```

2. **Start Supabase Local**
   ```bash
   npm run supabase:start
   ```
   *This starts the local database, auth, and studio.*

3. **Configure Environment**
   Run `supabase status` to see your API URL and Anon Key.
   Copy them to `apps/web/.env.local` (create it if missing, see `.env.local.example`).

   ```bash
   cp .env.local.example apps/web/.env.local
   # Edit apps/web/.env.local with values from `supabase status`
   ```
   **Important:** 
   - `NEXT_PUBLIC_SUPABASE_URL`: API URL (e.g., http://127.0.0.1:54321)
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`: anon key

4. **Start Web App**
   ```bash
   npm run dev
   # OR to run concurrently (if env is set)
   npm run dev:local
   ```

5. **Visit the App**
   - Web App: [http://localhost:3000](http://localhost:3000)
   - Supabase Studio: [http://127.0.0.1:54323](http://127.0.0.1:54323) (Database Dashboard)
   - Inbucket: [http://127.0.0.1:54324](http://127.0.0.1:54324) (Check Magic Link Emails here)

## Development Commands

- `npm run supabase:start`: Start local backend.
- `npm run supabase:stop`: Stop local backend.
- `npm run supabase:reset`: Reset database (DROP all data) and re-seed.
- `npm run dev`: Start Next.js app.
- `npm run test:e2e`: Run Playwright smoke tests.

## Features

- **Auth**: Magic Link (Email) via Supabase Auth + Inbucket.
- **Role Based Access**: 
  - Admin/Moderator (set via SQL or Studio)
  - Verified Users
  - Project Team (Owner, Core, Volunteer)
- **Projects**: Create, Manage, Public Profile.
- **Open Calls**: Create calls for help, apply to calls.
- **Dashboard**: Weekly check-ins (mockup), Applications inbox, checklist.
- **Local First**: Everything runs on Docker + Localhost.

## Troubleshooting

- **Supabase requires Docker**: Ensure Docker Desktop is running.
- **Ports in use**: If 54321/54323 etc are taken, stop other supabase instances (`supabase stop`).
- **Emails not arriving**: Check Inbucket at port 54324 (or check `supabase status` output for Inbucket URL).
