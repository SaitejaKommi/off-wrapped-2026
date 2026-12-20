// Builds data/stats.json from the GitHub REST API.
//   GITHUB_TOKEN=ghp_xxx npm run stats
// A fine-grained token with "Public repositories (read-only)" is enough (no extra permissions).
import { writeFile } from 'node:fs/promises';

const ORG = 'openfoodfacts';
const YEAR = Number(process.env.YEAR || 2026);
const token = process.env.GITHUB_TOKEN;
if (!token) console.warn('No GITHUB_TOKEN set: unauthenticated calls are limited to 60/hour and will not be enough.');

const headers = { Accept: 'application/vnd.github+json', 'User-Agent': 'off-wrapped', ...(token ? { Authorization: `Bearer ${token}` } : {}) };
const isBot = (u) => u.type === 'Bot' || /bot$/i.test(u.login) || /\[bot\]/i.test(u.login);
const start = `${YEAR}-01-01`;
const end = `${YEAR + 1}-01-01`;

// Every repo of the org except forks (type=sources), archived ones included since they may have had PRs this year.
async function orgRepos() {
  const repos = [];
  for (let page = 1; ; page++) {
    const res = await fetch(`https://api.github.com/orgs/${ORG}/repos?type=sources&per_page=100&page=${page}`, { headers });
    if (!res.ok) throw new Error(`Listing ${ORG} repos: HTTP ${res.status}`);
    const batch = await res.json();
    repos.push(...batch.map((r) => r.name));
    if (batch.length < 100) break;
  }
  return repos.sort();
}

async function repoStats(repo) {
  const out = { total: 0, merged: 0, months: Array.from({ length: 12 }, () => [0, 0]), users: {} };
  for (let page = 1; ; page++) {
    const res = await fetch(`https://api.github.com/repos/${ORG}/${repo}/pulls?state=all&sort=created&direction=desc&per_page=100&page=${page}`, { headers });
    if (res.status === 403 || res.status === 429) {
      const reset = res.headers.get('x-ratelimit-reset');
      throw new Error(`Rate limited on ${repo} (resets ${reset ? new Date(reset * 1000).toISOString() : 'unknown'})`);
    }
    if (!res.ok) throw new Error(`${repo}: HTTP ${res.status}`);
    const prs = await res.json();
    let reachedOlder = false;
    for (const pr of prs) {
      if (pr.created_at >= end) continue;
      if (pr.created_at < start) { reachedOlder = true; break; }
      if (isBot(pr.user)) continue;
      const u = (out.users[pr.user.login] ||= [0, 0]);
      u[0]++; out.total++;
      out.months[Number(pr.created_at.slice(5, 7)) - 1][0]++;
      if (pr.merged_at) {
        u[1]++; out.merged++;
        if (pr.merged_at.startsWith(String(YEAR))) out.months[Number(pr.merged_at.slice(5, 7)) - 1][1]++;
      }
    }
    if (reachedOlder || prs.length < 100) break;
  }
  return out;
}

// --soft (used by `npm run build`): never fail the build. Without a token, or if GitHub errors,
// keep the existing data/stats.json snapshot.
const soft = process.argv.includes('--soft');
if (soft && !token) {
  console.log('fetch-stats: no GITHUB_TOKEN, keeping the existing data/stats.json snapshot.');
  process.exit(0);
}

try {
  const result = { generatedAt: new Date().toISOString().slice(0, 10), year: YEAR, repos: {} };
  for (const repo of await orgRepos()) {
    const stats = await repoStats(repo);
    if (!stats.total) continue; // keep the file small: skip repos without PRs this year
    result.repos[repo] = stats;
    console.log(`${repo}: ${stats.total} PRs, ${stats.merged} merged, ${Object.keys(stats.users).length} people`);
  }
  await writeFile(new URL('../data/stats.json', import.meta.url), JSON.stringify(result));
  console.log('Wrote data/stats.json');
} catch (e) {
  if (!soft) throw e;
  console.warn(`fetch-stats: ${e.message}. Keeping the existing data/stats.json snapshot.`);
}
