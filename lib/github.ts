import { ORG, REPO_LABELS, YEAR } from './constants';
import { rankFor } from './stats';
import type { UserWrapped } from './types';

const API = process.env.GITHUB_API_BASE || 'https://api.github.com';
const TOKEN = process.env.GITHUB_TOKEN;

export class GhError extends Error {
  constructor(public kind: 'not_found' | 'rate_limited' | 'upstream', message: string) {
    super(message);
  }
}

type SearchItem = {
  created_at: string;
  repository_url: string;
  user: { login: string } | null;
  pull_request?: { merged_at: string | null };
};

async function searchPage(q: string, page: number): Promise<{ total: number; items: SearchItem[] }> {
  const url = `${API}/search/issues?q=${encodeURIComponent(q)}&per_page=100&page=${page}&sort=created&order=asc`;
  const res = await fetch(url, {
    cache: 'no-store',
    headers: {
      Accept: 'application/vnd.github+json',
      'X-GitHub-Api-Version': '2022-11-28',
      'User-Agent': 'off-wrapped',
      ...(TOKEN ? { Authorization: `Bearer ${TOKEN}` } : {}),
    },
  });
  if (res.status === 422) throw new GhError('not_found', 'GitHub user not found');
  if (res.status === 403 || res.status === 429) throw new GhError('rate_limited', 'GitHub rate limit reached');
  if (!res.ok) throw new GhError('upstream', `GitHub returned ${res.status}`);
  const j = (await res.json()) as { total_count: number; items: SearchItem[] };
  return { total: j.total_count, items: j.items };
}

// Small in-memory cache so repeat lookups (and share-link visits) do not burn API quota.
const TTL = 30 * 60 * 1000;
const MAX_CACHE = 500; // bounded so a stream of random usernames cannot grow memory forever
const cache = new Map<string, { at: number; value: UserWrapped | null }>();

/** All of a person's pull requests in the org for the year, turned into Wrapped stats. null = none found. */
export async function getUserWrapped(login: string): Promise<UserWrapped | null> {
  const key = login.toLowerCase();
  const hit = cache.get(key);
  if (hit && Date.now() - hit.at < TTL) return hit.value;

  const q = `author:${login} org:${ORG} is:pr created:${YEAR}-01-01..${YEAR}-12-31`;
  const found: SearchItem[] = [];
  for (let page = 1; page <= 10; page++) {
    const { total, items: batch } = await searchPage(q, page);
    found.push(...batch);
    if (batch.length < 100 || found.length >= total) break;
  }
  // `author:` also matches PRs opened by the Copilot agent on the person's behalf: keep only their own PRs.
  const items = found.filter((it) => it.user?.login.toLowerCase() === login.toLowerCase());

  let value: UserWrapped | null = null;
  if (items.length) {
    const perRepo = new Map<string, { opened: number; merged: number }>();
    const months = Array.from({ length: 12 }, () => 0);
    let merged = 0, mainOpened = 0, mainMerged = 0;
    let firstPR = items[0].created_at;
    for (const it of items) {
      const repo = it.repository_url.split('/').pop() as string;
      const r = perRepo.get(repo) ?? { opened: 0, merged: 0 };
      const isMerged = Boolean(it.pull_request?.merged_at);
      r.opened++;
      if (isMerged) { r.merged++; merged++; }
      perRepo.set(repo, r);
      months[Number(it.created_at.slice(5, 7)) - 1]++;
      if (repo in REPO_LABELS) { mainOpened++; if (isMerged) mainMerged++; }
      if (it.created_at < firstPR) firstPR = it.created_at;
    }
    const canonical = items[0].user?.login ?? login;
    value = {
      login: canonical,
      year: YEAR,
      opened: items.length,
      merged,
      mergeRate: Math.round((merged / items.length) * 100),
      repos: [...perRepo.entries()]
        .map(([repo, r]) => ({ repo, label: REPO_LABELS[repo] ?? repo, main: repo in REPO_LABELS, ...r }))
        .sort((a, b) => b.merged - a.merged || b.opened - a.opened),
      months,
      busiest: months.indexOf(Math.max(...months)),
      firstPR,
      rank: rankFor(canonical, mainOpened, mainMerged),
    };
  }
  if (cache.size >= MAX_CACHE) cache.delete(cache.keys().next().value as string); // evict oldest
  cache.set(key, { at: Date.now(), value });
  return value;
}
