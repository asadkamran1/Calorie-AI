# Calorie AI

A responsive Next.js food journal with AI-assisted meal analysis, editable nutrition estimates, Supabase authentication and persistence, dashboard trends, and account data controls.

Nutrition results are estimates for general information only—not medical advice. Images are sent to Google Gemini only when a signed-in user requests analysis; scans are not stored by default.

## Requirements

- Node.js 20.9 or newer (Next.js 16 runtime requirement)
- npm
- A Supabase project for authentication and persistent data
- A Google Gemini API key for live image analysis

The public landing page and app interface can be explored without credentials. Authentication, saving, analysis, and account tools require configured Supabase credentials. Gemini is only required for photo analysis.

## Local development

```bash
npm install
Copy-Item .env.example .env.local
```

Set the values described below in `.env.local`, then start the app:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Supabase setup

1. Create a Supabase project.
2. In **Project Settings → API**, copy the project URL and publishable/anon key into `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY`.
3. Keep the service-role key only in `SUPABASE_SERVICE_ROLE_KEY`. It is only used server-side for explicit account deletion; never expose it to client code.
4. Apply the SQL migration:

   ```bash
   npx supabase login
   npx supabase link --project-ref YOUR_PROJECT_REF
   npx supabase db push
   ```

   Or review and run [`supabase/migrations/202612270001_initial_schema.sql`](./supabase/migrations/202612270001_initial_schema.sql) in the Supabase SQL editor.
5. In **Authentication → URL Configuration**, set the Site URL to `http://localhost:3000`, and add `http://localhost:3000/auth/callback` to the allowed redirect URLs. Add your production domain and its callback after deployment.
6. Configure email verification and a production SMTP provider in Supabase Auth. For Google sign-in, configure the Google OAuth provider in Supabase, add the callback URL shown by Supabase to the Google Cloud OAuth client, then set `NEXT_PUBLIC_GOOGLE_OAUTH_ENABLED=true`.

The migration creates user-owned profile, nutrition goal, preference, meal, food item, and AI usage tables; indexes; ownership RLS policies; atomic daily AI limits; and a private `meal-images` bucket with user-folder policies. Scanner images are not retained by default. Users may explicitly opt to keep a photo with a saved meal; it is stored privately and served with short-lived signed URLs.

## Gemini setup

1. Create an API key in Google AI Studio for the Gemini API.
2. Add it as `GEMINI_API_KEY` in the local server environment or deployment secret settings. Never use a `NEXT_PUBLIC_` prefix.
3. `GEMINI_MODEL` defaults to `gemini-3.5-flash-lite`; override only with a model available to your API key.

The analyze endpoint requires a verified signed-in user, validates and compresses supported images, applies a persistent per-user daily scan limit, requests JSON, and rejects malformed nutrition data. Provider failures consume the attempted scan quota to prevent retries being used as a quota bypass.

## Environment variables

| Variable | Required | Use |
| --- | --- | --- |
| `NEXT_PUBLIC_SITE_URL` | Recommended | Canonical metadata and auth callback URL |
| `NEXT_PUBLIC_SUPABASE_URL` | For auth/data | Public Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | For auth/data | Public Supabase publishable/anon key; database access remains protected by RLS |
| `NEXT_PUBLIC_GOOGLE_OAUTH_ENABLED` | No | Show the Google sign-in option only after the Supabase OAuth provider is configured |
| `SUPABASE_SERVICE_ROLE_KEY` | For account deletion | Server-only Supabase admin key |
| `GEMINI_API_KEY` | For food analysis | Server-only Google Gemini key |
| `GEMINI_MODEL` | No | Gemini model name; defaults to `gemini-3.5-flash-lite` |

## Checks

```bash
npm run lint
npm run typecheck
npm run build
```

The app also includes focused automated tests for nutrition-result and goal validation.

## Vercel deployment

1. Import the repository into Vercel. Do not deploy publicly until you have reviewed the privacy/legal copy, provider settings, budget limits, and this deployment plan.
2. The repository's [`vercel.json`](./vercel.json) selects the Next.js framework and `.next` build output. In **Project Settings → Build and Deployment**, ensure the Framework Preset is **Next.js** and that no project-level override replaces `.next` with `public`; this is a server-rendered app, not a static export.
3. Configure all required environment variables for the intended Vercel environments. `GEMINI_API_KEY` and `SUPABASE_SERVICE_ROLE_KEY` must remain server-only.
4. Apply the Supabase migration and set the production Site URL and callback allowlist to `https://YOUR_DOMAIN/auth/callback`.
5. Configure Google OAuth redirect URLs and production email delivery if those providers are enabled.
6. Run the checks above, then deploy only with explicit approval. Set Google Cloud API quotas and billing alerts before enabling Gemini in production.

## Privacy and security notes

- Supabase RLS and server-side authorization limit records to their owner.
- The model key never reaches the browser; API inputs and model JSON are validated with Zod.
- Images are decoded/re-encoded in the browser to strip metadata and reduce size, then sent to the server for format/size checking before Gemini.
- The database stores daily AI usage counters; each verified account may attempt up to 15 analyses per UTC calendar day.
- Private account pages are marked `noindex`; `robots.txt` disallows application and API paths.
- Before public launch, arrange a support contact, review legal terms for the target jurisdiction, run a real Supabase RLS test, and review Google Gemini data processing terms.
