import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import './HomeConnect.css';

/** A short invitation to Oasis Connect, the members' space, pointing to its page. */
export function HomeConnect() {
  return (
    <section className="section home-connect" aria-labelledby="home-connect-title">
      <div className="home-connect-panel">
        <div className="home-connect-text" data-reveal>
          <h2 id="home-connect-title">Your church, in your pocket.</h2>
          <p>
            Oasis Connect keeps our church family close through the week: announcements, house
            fellowships, departments, events and the Bible, all in one place. It&rsquo;s free for
            everyone who worships with us.
          </p>
          <div className="home-connect-actions">
            <Link className="btn is-icon-end" to="/connect">
              Discover Oasis Connect
              <ArrowRight size={20} aria-hidden="true" />
            </Link>
          </div>
        </div>
        <figure className="home-connect-phone" aria-hidden="true">
          <img src="/assets/connect/feed.jpg" alt="" width={390} height={664} loading="lazy" />
        </figure>
      </div>
    </section>
  );
}
