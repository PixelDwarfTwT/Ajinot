# AJINOT Portfolio — Client Guide

## Open the admin

Visit `/admin` on the portfolio site. The dashboard has four tabs: Photography, Design Works, Experience, and About Me. Use the public preview links to check each section as you edit it.

Without Supabase settings, the dashboard runs in **Local Preview** mode and asks for a passcode. The default preview passcode is `ajinot-admin`; set `VITE_ADMIN_PASSCODE` before sharing the local preview. Local data and compressed image uploads stay in this browser’s IndexedDB. They do not sync to other browsers or devices. Export a JSON backup before changing devices or clearing browser data.

## Manage portfolio content

- **Photography:** choose a collection, update its details and visibility, or create/delete a collection. Drop multiple JPEG, PNG, or WebP images into the upload area. Images are resized to at most 2000px on the long edge. Reorder frames with drag-and-drop or arrow buttons, set a cover image, and edit each image’s caption, alt text, camera, lens, and settings.
- **Design Works:** add a project, choose its category, add one or more images, edit the description and tools, change visibility, and reorder the project list.
- **Experience:** create or edit a role, client or organization, category, timeframe, summary, highlights, and tools. Change order with drag-and-drop or arrow buttons.
- **About Me:** update the wordmark, name, role, opening tagline, biography, statement, years active, CV URL, focus tags, avatar, and social links. Changes show on the public site after saving.

## Connect Supabase for a hosted site

1. Create a Supabase project and run [`supabase/schema.sql`](supabase/schema.sql) in its SQL editor. For a project that already uses this portfolio, run the newest SQL migration in `supabase/migrations` before deploying the updated app; it makes portfolio media private, converts existing media URLs, and adds atomic saves.
2. In Supabase Auth, create the owner’s email/password account, disable public sign-ups, and set the user’s server-managed `app_metadata.portfolio_role` to `owner`. Do not use a service-role key in the website.
3. Set `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY` in the hosting environment. `VITE_SUPABASE_ANON_KEY` remains a compatibility fallback for older projects. Never use a Supabase secret or service-role key in this browser app. With the URL and publishable key present, the app uses Supabase Auth, the five RLS-protected portfolio tables, and the private `portfolio-media` Storage bucket. Public media is served through temporary signed URLs only when a published portfolio record references it.
4. Rebuild and deploy. Sign into `/admin` with the owner email and password. The first successful save writes the bundled AJINOT seed content to the tables.

The public site only displays a contact email if `VITE_CONTACT_EMAIL` is set. Contact form delivery requires `VITE_CONTACT_ENDPOINT`. Do not add personal contact details that you do not want displayed publicly.

## Deploy on Vercel

1. Import the portfolio repository into Vercel and use the Vite framework preset. The project root is the folder containing `package.json`.
2. Set the build command to `npm run build` and the output directory to `dist`. The root [`vercel.json`](vercel.json) includes the SPA rewrite needed for direct visits and refreshes on routes such as `/about` and `/artwork/fotografi/1`.
3. Add these environment variables for Production (and Preview if you want previews to use the hosted portfolio data): `VITE_SITE_URL` to the deployed origin, `VITE_BASE_PATH=/`, `VITE_SUPABASE_URL`, and `VITE_SUPABASE_PUBLISHABLE_KEY`. Set `CRON_SECRET` to a random server-only value so the scheduled Supabase keepalive request can authenticate. Add `VITE_CONTACT_EMAIL` and `VITE_CONTACT_ENDPOINT` only when those public contact features are configured. Do not add a Supabase secret or service-role key.
4. Deploy, then verify the root and a nested route by opening and refreshing each URL. Once the final Vercel URL is known, set `VITE_SITE_URL` to that exact origin and redeploy so the generated sitemap and robots file use the production host.
