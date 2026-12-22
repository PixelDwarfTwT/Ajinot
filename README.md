# AJINOT Portfolio

React 18 and Vite portfolio for AJINOT, with photography and design galleries, a responsive admin workspace, and Supabase-backed publishing.

## Local setup

1. Install dependencies with `npm install`.
2. Copy `.env.example` to `.env.local` and fill in the values you need. The local admin preview works without Supabase credentials.
3. Start the site with `npm run dev`.

## Checks

- `npm run lint` — ESLint
- `npm test` — seeded content contracts
- `npm run build` — production build, SPA fallback, sitemap, and robots file
- `npm run mockup` — recapture the visual review suite

## Vercel

Import this repository with the Vite preset. Use `npm run build` and `dist`; the root `vercel.json` configures client-side route fallback. Set `VITE_BASE_PATH=/`, `VITE_SITE_URL`, `VITE_SUPABASE_URL`, and `VITE_SUPABASE_PUBLISHABLE_KEY` in the Vercel project. See [CLIENT_GUIDE.md](CLIENT_GUIDE.md) for Supabase owner setup and contact settings.
