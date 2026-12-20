import type { Metadata } from 'next';
import TeamStory from '../../components/TeamStory';
import { YEAR } from '../../lib/constants';
import { team } from '../../lib/stats';

export function generateMetadata(): Metadata {
  return {
    title: `Open Food Facts Wrapped ${YEAR}: the team`,
    description: 'Our year on GitHub: top contributors, busiest projects and busiest month.',
    openGraph: { images: ['/api/og'] },
    twitter: { card: 'summary_large_image', images: ['/api/og'] },
  };
}

export default function TeamPage() {
  const t = team();
  return (
    <>
      <TeamStory data={t} />
      <p className="note center">Team numbers cover every Open Food Facts repository (pull requests opened in {YEAR}), as of {t.generatedAt}. Bots are excluded.</p>
    </>
  );
}
