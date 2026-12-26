# Calorie AI - Development Progress

## Roadmap

- [x] Phase 0: establish architecture, engineering rules, security requirements, and visual design.
- [x] Phase 1: scaffold Next.js, shared styling, navigation, landing page, metadata, and accessible responsive layout.
- [x] Phase 2: configure Supabase SSR clients, auth flows, protected pages, SQL migration, and RLS.
- [x] Phase 3: build scanner UI, validated Gemini API integration, usage limits, and editable nutrition result.
- [x] Phase 4: implement meal persistence, dashboard calculations, history, goals, settings, and export/deletion.
- [x] Phase 5: documentation, environment template, focused tests, browser review, lint/type-check/build, and deployment readiness.

## Completed

- Phase 0: `agent.md`, `design.md`, and this roadmap created before application code.
- Initial repository inspection: repository had no application files.
- Phase 1: Next.js shell, responsive landing page, legal information pages, metadata, sitemap/robots rules, and Supabase-ready auth forms created.
- Phase 2: Supabase SSR browser/server clients, cookie refresh proxy, email/password and optional Google auth flows, password reset, Postgres migration, owner-only RLS, and verified-user API guard created.
- Phase 3: scanner supports file/camera/drop input, browser-side image re-encoding, server-side Gemini JSON analysis, Zod output validation, persistent UTC-day usage limit, manual edits, and optional private photo retention.
- Phase 4: saved meal CRUD, real-data dashboard and seven-day trend, search/type filters, profile/goals/preferences, data export, and account deletion flow implemented.
- Phase 5: setup documentation, environment template, focused tests, browser review, lint, type-check, production build, and Vercel deployment notes completed.

## Pending

- Live integration verification with Supabase Auth/RLS/Storage and Gemini, which requires project credentials.
- Public deployment, which requires explicit approval.

## Known issues and external requirements

- No Gemini or Supabase credentials are present yet. Live analysis, authentication, and cloud persistence require the user to configure environment variables and complete Supabase setup.
- No public deployment will be performed without explicit approval.
- External authentication, RLS execution against a live Supabase project, Gemini API behavior, and Vercel deployment remain unverified without project credentials.

## Verification log

- Initial `git status --short --branch`: clean, on `main`; no application files existed.
- Phase 5 verification: `npm test` passed (6 focused cases); `npm run lint`, `npm run typecheck`, and `npm run build` passed. Production build routes `/app`, `/app/meals`, `/app/scan`, and `/app/settings` as dynamic/noindex pages. Browser review covered the landing page, guest dashboard, scanner/manual editor, auth fallback without credentials, and a 375px mobile viewport with no horizontal overflow.
- Live configuration verification: Supabase project URL and publishable key are loaded, the core migrated tables and `meal-images` bucket are reachable, and a live Supabase sign-in attempt reaches Auth and returns the expected invalid-credentials response.
- Gemini verification: the configured key successfully calls `gemini-3.5-flash-lite`; the previous `gemini-2.5-flash` model was updated because it is unavailable to the configured account.
