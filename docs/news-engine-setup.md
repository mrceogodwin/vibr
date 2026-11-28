# VIBR News Engine setup

This guide is for the VIBR deployment owner. The News Engine uses the existing Supabase project and the existing server-side Supabase service-role client. It does not put privileged keys in browser code.

## 1. Apply the database migration

In the VIBR Supabase project, open **SQL Editor** and run the complete file:

`supabase/migrations/202611280001_vibr_news_engine.sql`

The migration creates:

- `public.news_articles` — imported headlines and VIBR newsroom updates.
- `public.news_settings` — the topic filters and publication mode.
- RLS that exposes only rows whose status is `published`.
- No browser-facing write policy. Writes are made by the server-side News API.

Do not run the migration against Neon; this VIBR repository currently uses Supabase Auth and Supabase Postgres.

## 2. Configure the Vercel environment

In the **vibr** Vercel project, add these server-only variables:

| Variable | Target | Purpose |
|---|---|---|
| `VIBR_SUPER_ADMIN_IDS` | Preview and Production | Comma-separated Supabase Auth user UUIDs allowed to manage the News Engine. |
| `CRON_SECRET` | Production | A long, randomly generated secret used to authenticate Vercel's scheduled scan. |
| `SUPABASE_URL` | Preview and Production | Existing server-side Supabase project URL. |
| `SUPABASE_SERVICE_ROLE_KEY` | Preview and Production | Existing server-only service-role key used by the video API and News Engine. |

Keep `SUPABASE_SERVICE_ROLE_KEY` and `CRON_SECRET` as Sensitive/Encrypted variables. Do not prefix them with `REACT_APP_` or `NEXT_PUBLIC_`.

The Admin News Engine panel displays the signed-in user's Supabase Auth ID when access is denied. Copy that UUID into `VIBR_SUPER_ADMIN_IDS`. Do not use the Vercel account ID or the editable `profiles.role` field.

If the account has a trusted Supabase Auth `app_metadata.vibr_role = "super_admin"` claim (or `app_metadata.role = "super_admin"`), the API also accepts that claim.

## 3. Use the News Engine

1. Sign in with the authorised Super Admin account.
2. Open the Admin dashboard and choose **News**.
3. Select the topics that matter to VIBR: AI, technology, business, startups, funding, Africa, fintech and science.
4. Start with **Review before publishing**. Run a Global Scan to fetch recent stories from the configured publisher RSS feeds.
5. Publish or reject stories from the editorial queue.
6. Use **Publish a platform update** for VIBR product launches, platform milestones and major community breakthroughs.

The public homepage only displays published stories. External links open at the original publisher. VIBR newsroom updates open in an in-page story panel.

Enable **Automatic publishing** only after reviewing the quality and relevance of the first scans. When enabled, matching stories are published automatically after URL deduplication and relevance filtering.

## 4. Scheduled scans

The Vercel configuration schedules `/api/news?cron=1` at **06:00 UTC daily (07:00 West Africa Time)**. Vercel sends the `CRON_SECRET` as a Bearer token. The API rejects scheduled requests that do not provide the secret.

Vercel Hobby supports daily cron schedules; the schedule runs only after a Production deployment includes this configuration. Preview deployments can still run a scan manually from the Admin News tab.

## Publisher sources

The current fixed RSS source list includes TechCabal, BBC Technology, BBC Business, TechCrunch, MIT Technology Review AI, The Verge AI, Bloomberg Technology, Business Insider Africa and Africanews Business.

News summaries are taken from publisher feed descriptions where available. Story titles, source names and publication timestamps are kept with the article, and links point to the original publisher. VIBR does not copy full publisher articles.
