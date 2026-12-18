export type Person = { login: string; opened: number; merged: number };
export type RepoSummary = { repo: string; label: string; opened: number; merged: number; contributors: number };

export type TeamData = {
  year: number;
  generatedAt: string;
  opened: number;
  merged: number;
  contributors: number;
  repos: RepoSummary[];
  top: Person[]; // top 10 by merged PRs
  months: number[]; // PRs opened per month
  busiest: number; // index into months
};

export type UserWrapped = {
  login: string;
  year: number;
  opened: number;
  merged: number;
  mergeRate: number;
  repos: { repo: string; label: string; opened: number; merged: number; main: boolean }[];
  months: number[];
  busiest: number;
  firstPR: string; // ISO timestamp
  rank: null | { rank: number; total: number; topPercent: number; shareOfMerged: number };
};
