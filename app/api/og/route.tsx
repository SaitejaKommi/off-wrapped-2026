import { ImageResponse } from 'next/og';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { C } from '../../../lib/theme';

export const runtime = 'nodejs';

// Only used as the link-preview image when a Wrapped link is pasted on X, LinkedIn, WhatsApp...
// The app itself shows live slides, not images.
export async function GET(req: Request) {
  const raw = new URL(req.url).searchParams.get('u') || '';
  const user = /^[a-z\d-]{1,39}$/i.test(raw) ? raw : '';
  const dir = path.join(process.cwd(), 'node_modules/@fontsource/public-sans/files');
  const fonts = await Promise.all(
    ([700, 800] as const).map(async (weight) => ({
      name: 'Public Sans', weight, style: 'normal' as const,
      data: await readFile(path.join(dir, `public-sans-latin-${weight}-normal.woff`)),
    })),
  );
  const logo = `data:image/svg+xml;base64,${(await readFile(path.join(process.cwd(), 'public/logo.svg'))).toString('base64')}`;
  return new ImageResponse(
    (
      <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', width: 1200, height: 630, background: C.brown, color: C.cream, padding: 64, fontFamily: 'Public Sans' }}>
        <div style={{ display: 'flex', background: C.white, borderRadius: 22, padding: '14px 26px', alignSelf: 'flex-start' }}>
          <img src={logo} width={276} height={48} />
        </div>
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          {user ? <div style={{ display: 'flex', fontSize: 64, fontWeight: 800 }}>@{user}</div> : null}
          <div style={{ display: 'flex', fontSize: user ? 84 : 110, fontWeight: 800, lineHeight: 1.05, color: C.orange }}>Wrapped 2026</div>
          <div style={{ display: 'flex', fontSize: 34, fontWeight: 700, marginTop: 14 }}>{user ? 'My year building open food data' : 'Our year building open food data'}</div>
        </div>
      </div>
    ),
    { width: 1200, height: 630, fonts },
  );
}
