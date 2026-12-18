'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import Story from './Story';
import UsernameForm from './UsernameForm';
import { userSlides } from './slides';
import type { UserWrapped } from '../lib/types';

type State =
  | { status: 'loading' }
  | { status: 'ok'; data: UserWrapped }
  | { status: 'error'; kind: string };

const MESSAGES: Record<string, (u: string) => string> = {
  not_found: (u) => `We could not find a GitHub user called @${u}. Check the spelling and try again.`,
  no_prs: (u) => `We found no pull requests by @${u} in 2026 across the Open Food Facts repositories. Reviews and issues are not counted yet.`,
  rate_limited: () => 'GitHub is limiting requests right now. Please try again in a minute.',
  upstream: () => 'Something went wrong while talking to GitHub. Please try again.',
};

export default function UserStory({ username }: { username: string }) {
  const [state, setState] = useState<State>({ status: 'loading' });

  useEffect(() => {
    const ac = new AbortController();
    setState({ status: 'loading' });
    fetch(`/api/user/${encodeURIComponent(username)}`, { signal: ac.signal })
      .then(async (r) => {
        const j = await r.json();
        setState(r.ok ? { status: 'ok', data: j as UserWrapped } : { status: 'error', kind: j.error ?? 'upstream' });
      })
      .catch((e) => { if (e.name !== 'AbortError') setState({ status: 'error', kind: 'upstream' }); });
    return () => ac.abort();
  }, [username]);

  if (state.status === 'ok') return <Story slides={userSlides(state.data)} />;

  return (
    <div className="story-wrap">
      <div className={`story ${state.status === 'loading' ? 'dark' : 'light'}`}>
        <div className="slide" style={{ justifyContent: 'center', alignItems: 'center', textAlign: 'center' }}>
          {state.status === 'loading' ? (
            <>
              <div className="spinner" aria-hidden="true" />
              <p className="lead rise">Fetching @{username}&apos;s pull requests from GitHub…</p>
              <div className="dots" aria-hidden="true"><i /><i /><i /></div>
            </>
          ) : (
            <>
              <h3 className="h">No Wrapped yet</h3>
              <p className="lead">{(MESSAGES[state.kind] ?? MESSAGES.upstream)(username)}</p>
              <UsernameForm />
              <p><Link href="/team" className="textlink">See the team Wrapped instead</Link></p>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
