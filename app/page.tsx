import Link from 'next/link';
import UsernameForm from '../components/UsernameForm';
import { YEAR } from '../lib/constants';

export default function Home() {
  return (
    <>
      <section className="landing">
        <h1>Open Food Facts <em>Wrapped {YEAR}</em></h1>
        <p className="lead">Our year on GitHub, as a story. See how the team did, then check your own.</p>
        <div className="choices">
          <div className="choice">
            <h2>Team Wrapped</h2>
            <p>The whole community: top contributors, busiest projects and our busiest month.</p>
            <Link href="/team" className="btn">Watch the team story</Link>
          </div>
          <div className="choice">
            <h2>Your Wrapped</h2>
            <p>Enter your GitHub username. We read your pull requests from GitHub and build your story on the spot.</p>
            <UsernameForm />
          </div>
        </div>
        <p className="note">Pull requests to the Open Food Facts organization on GitHub. Bots are excluded.</p>
      </section>
    </>
  );
}
