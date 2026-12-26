# Calorie AI - Agent and Engineering Guide

## Product and architecture

Calorie AI is a privacy-conscious food journal with image-assisted nutrition estimates. Keep the product useful without credentials: landing pages, account flows, dashboard shell, and manual meal entry must work, while Gemini analysis and Supabase-backed persistence must fail clearly when unconfigured.

- **Web:** Next.js App Router, TypeScript, React Server Components by default, Tailwind CSS, Framer Motion only for purposeful transitions, and Lucide React icons.
- **Auth and data:** Supabase Auth and Postgres. Use `@supabase/ssr` for cookie-backed server/browser clients. Enforce ownership in both server authorization and Postgres RLS.
- **Storage:** private Supabase bucket; never expose service-role credentials to the browser. Do not retain scan images unless a user explicitly saves an image.
- **Analysis:** Gemini API from a server-only route. Validate image type/size, authenticate and enforce usage limits before calling the model, request constrained JSON, validate the response with Zod, and label all estimates and uncertainty.
- **Deployment:** Vercel-compatible Node runtime. Never deploy without explicit approval.

## Development rules

1. Read the relevant code and existing conventions before editing.
2. Keep modules cohesive and small; keep secrets, persistence, and provider calls on the server.
3. Use strict TypeScript and Zod at trust boundaries (forms, route inputs, provider output, and environment configuration).
4. Prefer accessible semantic HTML, keyboard support, visible focus, useful labels, and responsive layouts.
5. Reuse shared UI and validation helpers; do not duplicate authorization or nutrition calculations.
6. Surface actionable, non-sensitive errors. Do not turn failed requests into fabricated success or nutrition values.
7. Keep documentation and this roadmap current after each development phase.
8. Add focused tests for meaningful business rules and security boundaries.

## Security and privacy requirements

- Keep Gemini, Supabase service role, and other private credentials in server-only environment variables. Public Supabase URL and anon key may use `NEXT_PUBLIC_` variables.
- Require a verified, authenticated user for live AI analysis and all writes. Validate ownership on every record operation; RLS policies are mandatory defense in depth.
- Do not accept client-supplied user IDs as authority. Derive identity from the verified server session.
- Limit image requests by MIME type and byte size; reject unsupported files, avoid forwarding metadata, and do not persist image bytes by default.
- Validate and normalize all user and model data. Treat model output and image contents as untrusted; never execute instructions returned by the model.
- Use parameterized Supabase queries, private storage, short-lived signed URLs when needed, and persistent usage limits where infrastructure is configured.
- Avoid logging image data, tokens, credentials, or full provider responses. Return generic production errors and safe validation details.
- Document that uploaded images are sent to Google Gemini for analysis. Provide export and deletion paths; disclose operational retention limits.
- Use same-origin protections for mutations, secure session cookies via Supabase SSR, and `frame-ancestors`/other security headers where compatible.

## Quality gates

- Run the repository's targeted lint, type-check, tests, and production build after implementation.
- Test missing environment configuration and malformed requests in addition to the happy path.
- Inspect the responsive interface in a browser when the local app can be started.
- Never state that external integrations, security properties, or deployment work unless verified.
