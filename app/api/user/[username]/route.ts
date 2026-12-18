import { GhError, getUserWrapped } from '../../../../lib/github';

export const dynamic = 'force-dynamic';

// GitHub usernames: 1-39 chars, alphanumeric or single hyphens, no leading/trailing hyphen.
const USERNAME = /^[a-z\d](?:[a-z\d]|-(?=[a-z\d])){0,38}$/i;

export async function GET(_req: Request, ctx: { params: Promise<{ username: string }> }) {
  const { username } = await ctx.params;
  if (!USERNAME.test(username)) return Response.json({ error: 'not_found' }, { status: 404 });
  try {
    const data = await getUserWrapped(username);
    if (!data) return Response.json({ error: 'no_prs' }, { status: 404 });
    return Response.json(data, { headers: { 'Cache-Control': 'public, s-maxage=1800, stale-while-revalidate=3600' } });
  } catch (e) {
    if (e instanceof GhError) {
      const status = e.kind === 'not_found' ? 404 : e.kind === 'rate_limited' ? 429 : 502;
      return Response.json({ error: e.kind }, { status });
    }
    return Response.json({ error: 'upstream' }, { status: 502 });
  }
}
