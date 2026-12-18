import raw from '../data/stats.json';
import { REPO_LABELS, YEAR, isBot } from './constants';
import type { Person, RepoSummary, TeamData } from './types';

// Team numbers come from data/stats.json, written by scripts/fetch-stats.mjs (runs before every build).
type RepoRaw = { total: number; merged: number; months: [number, number][]; users: Record<string, [number, number]> };
const data = raw as unknown as { generatedAt: string; year: number; repos: Record<string, RepoRaw> };

function build() {
  const people: Record<string, Person> = {};
  const repos: RepoSummary[] = [];
  const months = Array.from({ length: 12 }, () => 0);
  for (const [repo, r] of Object.entries(data.repos)) {
    let opened = 0, merged = 0, contributors = 0;
    for (const [login, [o, m]] of Object.entries(r.users)) {
      if (isBot(login)) continue;
      opened += o; merged += m; contributors++;
      const p = (people[login] ||= { login, opened: 0, merged: 0 });
      p.opened += o; p.merged += m;
    }
    repos.push({ repo, label: REPO_LABELS[repo] ?? repo, opened, merged, contributors });
    r.months.forEach(([o], i) => (months[i] += o));
  }
  const ranked = Object.values(people).sort((a, b) => b.merged - a.merged || b.opened - a.opened || a.login.localeCompare(b.login));
  repos.sort((a, b) => b.opened - a.opened);
  return { ranked, repos, months };
}
const built = build();

export function team(): TeamData {
  const { ranked, repos, months } = built;
  return {
    year: data.year ?? YEAR,
    generatedAt: data.generatedAt,
    opened: ranked.reduce((s, p) => s + p.opened, 0),
    merged: ranked.reduce((s, p) => s + p.merged, 0),
    contributors: ranked.length,
    repos,
    top: ranked.slice(0, 10),
    months,
    busiest: months.indexOf(Math.max(...months)),
  };
}

/** Rank a person by merged PRs in the main projects, against the team snapshot. */
export function rankFor(login: string, mainOpened: number, mainMerged: number) {
  if (mainMerged <= 0) return null;
  const others = built.ranked.filter((p) => p.login.toLowerCase() !== login.toLowerCase());
  const ahead = others.filter((p) => p.merged > mainMerged || (p.merged === mainMerged && p.opened > mainOpened)).length;
  const total = others.length + 1;
  const rank = ahead + 1;
  const teamMerged = others.reduce((s, p) => s + p.merged, 0) + mainMerged;
  return {
    rank,
    total,
    topPercent: Math.max(1, Math.ceil((rank / total) * 100)),
    shareOfMerged: teamMerged ? Math.round((mainMerged / teamMerged) * 1000) / 10 : 0,
  };
}
