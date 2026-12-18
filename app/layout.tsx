import type { Metadata, Viewport } from 'next';
import Link from 'next/link';
import '@fontsource/public-sans/400.css';
import '@fontsource/public-sans/600.css';
import '@fontsource/public-sans/700.css';
import '@fontsource/public-sans/800.css';
import './globals.css';

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'),
  title: 'Open Food Facts Wrapped 2026',
  description: 'Our year on GitHub: the team story and your own, built live from your pull requests.',
  icons: { icon: '/favicon.svg' },
  openGraph: { title: 'Open Food Facts Wrapped 2026', images: ['/api/og'] },
  twitter: { card: 'summary_large_image', images: ['/api/og'] },
};

export const viewport: Viewport = { themeColor: '#341100', width: 'device-width', initialScale: 1, viewportFit: 'cover' };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <main>
          <header className="sitehead">
            <Link href="/"><img src="/logo.svg" alt="Open Food Facts" /></Link>
            <nav>
              <Link href="/team">Team</Link>
              <Link href="/">My Wrapped</Link>
            </nav>
          </header>
          {children}
        </main>
      </body>
    </html>
  );
}
