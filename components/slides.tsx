'use client';
import Link from 'next/link';
import { useEffect, useState, type CSSProperties, type ReactNode } from 'react';
import type { SlideDef } from './Story';
import Words from './Words';
import { MONTHS, MONTHS_FULL, YEAR } from '../lib/constants';
import type { RepoSummary, TeamData, UserWrapped } from '../lib/types';

const nf = (n: number) => n.toLocaleString('en-US');
const delay = (i: number) => ({ '--i': i }) as CSSProperties;

function CountUp({ to, suffix = '', ms = 1300 }: { to: number; suffix?: string; ms?: number }) {
  const [v, setV] = useState(0);
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { setV(to); return; }
    let raf = 0;
    const t0 = performance.now();
    const tick = (t: number) => {
      const p = Math.min(1, (t - t0) / ms);
      setV(Math.round(to * (1 - Math.pow(1 - p, 3))));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [to, ms]);
  return <>{nf(v)}{suffix}</>;
}

function Avatar({ login, size }: { login: string; size: number }) {
  const [bad, setBad] = useState(false);
  if (bad) return <span className="av fallback" style={{ width: size, height: size, fontSize: size * 0.45 }}>{login.slice(0, 1).toUpperCase()}</span>;
  // eslint-disable-next-line @next/next/no-img-element
  return <img className="av" src={`https://github.com/${login}.png?size=${size * 2}`} width={size} height={size} alt="" onError={() => setBad(true)} />;
}

function Shell({ tag, children }: { tag: string; children: ReactNode }) {
  return (
    <>
      <div className="top"><span className="pill">{tag}</span><span className="yr">Wrapped {YEAR}</span></div>
      <div className="body">{children}</div>
      <div className="foot">
        <span className="logo"><img src="/logo.svg" alt="Open Food Facts" width={138} height={24} /></span>
        <span>github.com/openfoodfacts</span>
      </div>
    </>
  );
}

function Stat({ value, label, color, i }: { value: number; label: string; color?: string; i: number }) {
  return (
    <div className="stat rise" style={delay(i)}>
      <div className="num" style={color ? { color } : undefined}><CountUp to={value} suffix={label === 'merge rate' ? '%' : ''} /></div>
      <div className="lbl">{label}</div>
    </div>
  );
}

function BarRow({ label, sub, pct, i }: { label: string; sub: string; pct: number; i: number }) {
  return (
    <div className="barrow rise" style={delay(i)}>
      <div className="barlabel"><span>{label}</span><span className="sub">{sub}</span></div>
      <div className="track"><div className="fillbar grow" style={{ width: `${Math.max(3, pct)}%`, animationDelay: `${300 + i * 90}ms` }} /></div>
    </div>
  );
}

function Months({ months, busiest }: { months: number[]; busiest: number }) {
  const max = Math.max(...months, 1);
  return (
    <div className="months">
      {months.map((v, k) => (
        <div className="mcol" key={k}>
          <div className="mtrack"><div className={`mbar grow-y${k === busiest ? ' hot' : ''}`} style={{ height: `${Math.max(3, Math.round((v / max) * 100))}%`, animationDelay: `${250 + k * 60}ms` }} /></div>
          <span>{MONTHS[k].slice(0, 1)}</span>
        </div>
      ))}
    </div>
  );
}

// The "by project" slide fits 9 rows: the top projects, then one row for all the others.
const TOP_REPOS = 8;

function repoRows(repos: RepoSummary[]) {
  if (repos.length <= TOP_REPOS + 1) return repos;
  const rest = repos.slice(TOP_REPOS);
  return [
    ...repos.slice(0, TOP_REPOS),
    {
      repo: '_others',
      label: `${rest.length} other projects`,
      opened: rest.reduce((s, r) => s + r.opened, 0),
      merged: rest.reduce((s, r) => s + r.merged, 0),
      contributors: 0,
    },
  ];
}

export function teamSlides(t: TeamData): SlideDef[] {
  const rows = repoRows(t.repos);
  const maxRepo = Math.max(...rows.map((r) => r.opened), 1);
  return [
    {
      key: 't1', theme: 'dark',
      node: (
        <Shell tag="Our year">
          <h2 className="hero"><Words text="Open Food Facts" /><br /><em><Words text={`Wrapped ${t.year}`} from={3} /></em></h2>
          <p className="lead rise" style={delay(6)}>A year of open food data, built by people like you.</p>
          <p className="hint rise" style={delay(8)}>Tap to continue</p>
        </Shell>
      ),
    },
    {
      key: 't2', theme: 'light',
      node: (
        <Shell tag="By the numbers">
          <Stat value={t.opened} label="pull requests opened" i={0} />
          <Stat value={t.merged} label="pull requests merged" color="var(--green)" i={2} />
          <Stat value={t.contributors} label="contributors across our main projects" color="var(--dorange)" i={4} />
        </Shell>
      ),
    },
    {
      key: 't3', theme: 'light', seconds: 11,
      node: (
        <Shell tag="Top contributors">
          <h3 className="h rise">Most merged pull requests</h3>
          <ol className="people">
            {t.top.map((p, k) => (
              <li className={`person rise${k === 0 ? ' first' : ''}`} style={delay(k + 1)} key={p.login}>
                <span className="rk">{k + 1}</span>
                <Avatar login={p.login} size={40} />
                <Link href={`/u/${p.login}`} className="who">@{p.login}</Link>
                <span className="cnt"><b>{nf(p.merged)}</b> merged<small>{nf(p.opened)} opened</small></span>
              </li>
            ))}
          </ol>
        </Shell>
      ),
    },
    {
      key: 't4', theme: 'light',
      node: (
        <Shell tag="Where the work happened">
          <h3 className="h rise">Pull requests by project</h3>
          {rows.map((r, k) => (
            <BarRow key={r.repo} label={r.label} sub={`${nf(r.opened)} opened · ${nf(r.merged)} merged`} pct={(r.opened / maxRepo) * 100} i={k + 1} />
          ))}
        </Shell>
      ),
    },
    {
      key: 't5', theme: 'dark',
      node: (
        <Shell tag="Busiest month">
          <h2 className="hero month"><Words text={MONTHS_FULL[t.busiest]} /></h2>
          <p className="lead rise" style={delay(2)}>was our busiest month, with {nf(t.months[t.busiest])} pull requests opened.</p>
          <Months months={t.months} busiest={t.busiest} />
          <Link href="/" className="cta rise" style={delay(6)}>See your own Wrapped</Link>
        </Shell>
      ),
    },
  ];
}

function ShareButtons({ login, text }: { login: string; text: string }) {
  const [origin, setOrigin] = useState('');
  const [msg, setMsg] = useState('');
  const [canShare, setCanShare] = useState(false);
  useEffect(() => {
    setOrigin(window.location.origin);
    setCanShare(typeof navigator.share === 'function');
  }, []);
  const url = `${origin}/u/${login}`;
  const x = `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}&url=${encodeURIComponent(url)}`;
  const li = `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`;
  return (
    <div className="share">
      <div className="sharebtns">
        <a className="btn" href={x} target="_blank" rel="noreferrer">Post on X</a>
        <a className="btn" href={li} target="_blank" rel="noreferrer">LinkedIn</a>
        <button className="btn" onClick={async () => { await navigator.clipboard.writeText(url); setMsg('Link copied'); }}>Copy link</button>
        {canShare && <button className="btn" onClick={() => navigator.share({ text, url }).catch(() => {})}>More…</button>}
      </div>
      {msg && <p className="msg">{msg}</p>}
    </div>
  );
}

export function userSlides(u: UserWrapped): SlideDef[] {
  const maxRepo = Math.max(...u.repos.map((r) => r.opened), 1);
  const top = u.repos[0];
  const first = new Date(u.firstPR).toLocaleDateString('en-US', { month: 'long', day: 'numeric', timeZone: 'UTC' });
  const shareText = `My ${u.year} on Open Food Facts: ${u.opened} pull requests opened, ${u.merged} merged${u.rank ? `. Top ${u.rank.topPercent}% of contributors` : ''}. Get yours:`;
  return [
    {
      key: 'u1', theme: 'dark',
      node: (
        <Shell tag="Your year">
          <div className="rise"><Avatar login={u.login} size={120} /></div>
          <h2 className="hero small rise" style={delay(1)}>@{u.login}</h2>
          <p className="lead orange rise" style={delay(2)}>your {u.year} on Open Food Facts</p>
          <p className="hint rise" style={delay(4)}>Your first pull request was on {first}.</p>
        </Shell>
      ),
    },
    {
      key: 'u2', theme: 'light',
      node: (
        <Shell tag="Your numbers">
          <Stat value={u.opened} label="pull requests opened" i={0} />
          <Stat value={u.merged} label="pull requests merged" color="var(--green)" i={2} />
          <Stat value={u.mergeRate} label="merge rate" color="var(--dorange)" i={4} />
        </Shell>
      ),
    },
    {
      key: 'u3', theme: 'light',
      node: (
        <Shell tag="Your projects">
          <h3 className="h rise">Your home turf</h3>
          <p className="lead orange rise" style={delay(1)}>{top.label}</p>
          {u.repos.slice(0, 6).map((r, k) => (
            <BarRow key={r.repo} label={r.label} sub={`${nf(r.opened)} opened · ${nf(r.merged)} merged`} pct={(r.opened / maxRepo) * 100} i={k + 2} />
          ))}
        </Shell>
      ),
    },
    {
      key: 'u4', theme: 'dark',
      node: (
        <Shell tag="Your busiest month">
          <h2 className="hero month"><Words text={MONTHS_FULL[u.busiest]} /></h2>
          <p className="lead rise" style={delay(2)}>was your busiest month, with {nf(u.months[u.busiest])} pull requests opened.</p>
          <Months months={u.months} busiest={u.busiest} />
        </Shell>
      ),
    },
    {
      key: 'u5', theme: 'dark', confetti: true,
      node: u.rank ? (
        <Shell tag="Your standing">
          <p className="lead rise">By merged pull requests in our main projects, you are in the</p>
          <h2 className="hero big"><Words text={`top ${u.rank.topPercent}%`} from={2} /></h2>
          <p className="lead rise" style={delay(3)}>of {nf(u.rank.total)} contributors, ranked #{nf(u.rank.rank)}.</p>
          <p className="hint rise" style={delay(5)}>You wrote {u.rank.shareOfMerged}% of all merged pull requests in those projects.</p>
        </Shell>
      ) : (
        <Shell tag="Your standing">
          <h2 className="hero small"><Words text="Thank you" /></h2>
          <p className="lead rise" style={delay(2)}>Your pull requests landed outside our main projects, and every one of them counts.</p>
        </Shell>
      ),
    },
    {
      key: 'u6', theme: 'light',
      node: (
        <Shell tag="Share it">
          <div className="summary rise">
            <div className="sumhead"><Avatar login={u.login} size={56} /><div><b>@{u.login}</b><span>Open Food Facts Wrapped {u.year}</span></div></div>
            <div className="sumstats">
              <div><b>{nf(u.opened)}</b><span>opened</span></div>
              <div><b>{nf(u.merged)}</b><span>merged</span></div>
              <div><b>{u.rank ? `Top ${u.rank.topPercent}%` : top.label}</b><span>{u.rank ? 'of contributors' : 'home turf'}</span></div>
            </div>
          </div>
          <ShareButtons login={u.login} text={shareText} />
          <Link href="/team" className="cta ghost rise" style={delay(4)}>See the team Wrapped</Link>
        </Shell>
      ),
    },
  ];
}
