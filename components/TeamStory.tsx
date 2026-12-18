'use client';
import Story from './Story';
import { teamSlides } from './slides';
import type { TeamData } from '../lib/types';

export default function TeamStory({ data }: { data: TeamData }) {
  return <Story slides={teamSlides(data)} />;
}
