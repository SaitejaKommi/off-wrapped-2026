import type { Metadata } from 'next';
import UserStory from '../../../components/UserStory';
import { YEAR } from '../../../lib/constants';

type Props = { params: Promise<{ username: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { username } = await params;
  const name = decodeURIComponent(username);
  const og = `/api/og?u=${encodeURIComponent(name)}`;
  return {
    title: `@${name}'s Open Food Facts Wrapped ${YEAR}`,
    description: `See @${name}'s year on Open Food Facts, and generate your own.`,
    openGraph: { images: [og] },
    twitter: { card: 'summary_large_image', images: [og] },
  };
}

export default async function UserPage({ params }: Props) {
  const { username } = await params;
  return <UserStory username={decodeURIComponent(username)} />;
}
