import raw from '../data/stats.json';
import { REPO_LABELS, YEAR, isBot, projectOf } from './constants';
import type { Person, RepoSummary, TeamData } from './types';

// Team numbers come from data/stats.json, written by scripts/fetch-stats.mjs (runs before every build).
type RepoRaw = { total: number; merged: number; months: [number, number][]; users: Record<string, [number, number]> };
const data = raw as unknown as { generatedAt: string; year: number; repos: Record<string, RepoRaw> };

function build() {
  const people: Record<string, Person> = {};
  const projects = new Map<string, { opened: number; merged: number; logins: Set<string> }>();
  const months = Array.from({ length: 12 }, () => 0);
  for (const [repo, r] of Object.entries(data.repos)) {
    const project = projectOf(repo);
    const pr = projects.get(project) ?? { opened: 0, merged: 0, logins: new Set<string>() };
    for (const [login, [o, m]] of Object.entries(r.users)) {
      if (isBot(login)) continue;
      pr.opened += o; pr.merged += m; pr.logins.add(login); // someone on several repos of a project counts once
      const p = (people[login] ||= { login, opened: 0, merged: 0 });
      p.opened += o; p.merged += m;
    }
    projects.set(project, pr);
    r.months.forEach(([o], i) => (months[i] += o));
  }
  const repos: RepoSummary[] = [...projects.entries()].map(([repo, p]) => ({
    repo, label: REPO_LABELS[repo] ?? repo, opened: p.opened, merged: p.merged, contributors: p.logins.size,
  }));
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

/** Rank a person by merged PRs across the org, against the team snapshot. */
export function rankFor(login: string, opened: number, merged: number) {
  if (merged <= 0) return null;
  const others = built.ranked.filter((p) => p.login.toLowerCase() !== login.toLowerCase());
  const ahead = others.filter((p) => p.merged > merged || (p.merged === merged && p.opened > opened)).length;
  const total = others.length + 1;
  const rank = ahead + 1;
  const teamMerged = others.reduce((s, p) => s + p.merged, 0) + merged;
  return {
    rank,
    total,
    topPercent: Math.max(1, Math.ceil((rank / total) * 100)),
    shareOfMerged: teamMerged ? Math.round((merged / teamMerged) * 1000) / 10 : 0,
  };
}
