# FinTab

Production-grade Next.js fintech app with Supabase and AI advisory workflows.

## UX Update (2026 Fintech SaaS Refresh)

- Navigation refactor:
  - Sidebar now includes only `Dashboard`, `AI Advisor`, `Credit`, `Goals`.
  - Alerts moved to header bell dropdown with unread badge, severity tags, mark-as-read, and "View all alerts".
  - User account moved to header dropdown (avatar, email, Profile/Identity/Settings, Logout).
- New branded SVG logo added at `public/logo.svg` and used across app header, landing, auth, and favicon.
- Dashboard module launcher moved to the top with clickable cards and hover lift interactions.
- Signup redesigned into a 4-step flow:
  1. Account info
  2. Identity (PAN + legal name)
  3. Financial basics
  4. Finish
- PAN verification simulation added via static PAN profile mapping (`lib/pan-profiles.ts`) with auto-populated credit/financial defaults.
- Credit page redesigned into a PAN-linked credit intelligence experience with animated score count-up and gauge.
- Identity page redesigned as profile-centric identity management with editable PAN simulation.

## Tech Stack

- Next.js 15 (App Router)
- TypeScript (strict)
- Tailwind CSS
- Supabase Auth, Postgres, Storage, Realtime
- OpenAI (`gpt-4o-mini` default)
- Framer Motion
- Zod validation

## Design Tokens

- `lib/design/colors.ts`
- `lib/design/spacing.ts`
- `lib/design/typography.ts`

## Environment Variables

Set these in `.env.local`:

- `NEXT_PUBLIC_APP_NAME`
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `SUPABASE_SERVICE_ROLE_KEY`
- `OPENAI_API_KEY`
- `OPENAI_MODEL`

## Run

```bash
npm install
npm run dev
```

## Seed Demo Data

Demo credentials:

- Email: `ruchit.kukadiya@bacancy.com`
- Password: `password123`
- PAN: `ABCDE1234F` (verified simulation)

Run seed:

```bash
npm run seed
```

Seed includes:

- profile + financial baseline
- credit profile
- verified PAN identity document
- AI conversations
- alerts
- goals

## Routes

- Marketing: `/`
- Auth: `/login`, `/signup`
- Core app: `/dashboard`, `/ai-advisor`, `/credit`, `/goals`
- Additional pages: `/alerts`, `/identity`, `/profile`, `/settings`


