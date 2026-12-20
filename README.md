# Open Food Facts Wrapped 2026

An in-browser "story" (no images): a team Wrapped and a personal Wrapped for anyone who contributed to the Open Food Facts GitHub organization.

- `/` landing: Team Wrapped, or enter a GitHub username
- `/team` 5 slides: intro, totals, top 10 contributors, pull requests by project, busiest month
- `/u/<username>` 6 slides, built live from the GitHub API when the page opens: intro, your numbers, your projects, busiest month, your standing, share
- Tap or click right/left, arrow keys, or let it auto-advance. Hover or press to pause.
- `/api/user/<username>` the live lookup. `/api/og` is only the link-preview picture for X, LinkedIn and WhatsApp.

## How the numbers work

- **Team slides**: pull requests opened in 2026 across every repo of the `openfoodfacts` org (forks excluded). Bots are excluded. The "by project" slide shows the top 8 projects and groups the rest. Some repos are shown together as one project (e.g. open-prices + open-prices-frontend), see `PROJECTS` in `lib/constants.ts`. They come from `data/stats.json`, which `npm run build` refreshes from GitHub when `GITHUB_TOKEN` is set (and otherwise keeps the committed snapshot).
- **Personal slides**: all of the person's pull requests in the whole `openfoodfacts` org (any repo), through one GitHub search query, cached in memory for 30 minutes. "Your standing" ranks merged PRs against the team snapshot.
- Reviews and issues are not counted.

## GitHub token (needed)

Create a fine-grained token at https://github.com/settings/personal-access-tokens/new with
**Repository access: Public repositories (read-only)** and no extra permissions. Set it as `GITHUB_TOKEN`:

- on Render as an environment variable (used at runtime for personal lookups, and at build to refresh the team numbers)
- locally: `GITHUB_TOKEN=github_pat_xxx npm run stats` rewrites `data/stats.json`

Without a token GitHub allows only 10 search requests per minute for the whole server, so personal lookups will hit rate limits quickly.

## Run

```bash
npm install
GITHUB_TOKEN=github_pat_xxx npm run dev
```

## Deploy on Render

New Web Service from the repo (or use `render.yaml`): build `npm ci && npm run build`, start `npm start`.
Environment: `GITHUB_TOKEN`, and `NEXT_PUBLIC_SITE_URL` (your Render URL, so shared links preview correctly).
To refresh the team numbers later, redeploy (a Render deploy hook on a schedule works).
