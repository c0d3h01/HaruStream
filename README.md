# HaruStream

## Cloudflare Workers

Use Node.js 24 and the pnpm version pinned in `package.json`. Install dependencies with `pnpm install --frozen-lockfile`.

In Cloudflare Workers Builds, use the repository root and keep the Worker name set to `harustream`. The Wrangler configuration runs the OpenNext build before packaging. This lets you leave the dashboard's separate build command blank. Use `pnpm exec wrangler deploy` for production and `pnpm exec wrangler versions upload` for preview branches. Store `TMDB_API_KEY` in the Worker's Variables and Secrets settings.

Build the package locally with `pnpm run build:cloudflare`. To run it in the local Workers runtime, use `pnpm exec wrangler dev --local --port 8787`, then check that `GET /api/health` returns `{"ok":true}`. For local catalog testing, set `TMDB_API_KEY` in a Git-ignored `.dev.vars` file.
