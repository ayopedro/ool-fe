import { Link } from 'react-router-dom';
import { worshipPhoto } from '../../common/data/homeContent';
import './HomeContent.css';

// Word for word from rccg.org/mission-and-vision. Lines 4 and 5 refer to
// the others by number, which the cards show.
const MISSION = [
  'To make heaven.',
  'To take as many people with us.',
  'To have a member of RCCG in every family of all nations.',
  'To accomplish No. 1 above, holiness will be our lifestyle.',
  'To accomplish No. 2 and 3 above, we will plant churches within five minutes walking distance in every city and town of developing countries and within five minutes driving distance in every city and town of developed countries.',
  'We will pursue these objectives until every Nation in the world is reached for the Lord Jesus Christ',
];

/** Who we are, then the RCCG mission and vision as a set of cards. */
export function HomeAbout() {
  return (
    <>
      <section className="section church-story">
        <img
          src={worshipPhoto}
          alt="The Oasis of Life congregation worshipping together"
          loading="lazy"
        />
        <div data-reveal>
          <h2>Who we are</h2>
          <p>
            Oasis of Life Southampton is a parish of The Redeemed Christian Church of God Worldwide,
            worshipping in Southampton since June 2006. We love the Lord and we love each other.
            Come and celebrate Jesus Christ with us.
          </p>
          <Link className="link" to="/about">
            About our church
          </Link>
        </div>
      </section>
      <section className="section mission-section" aria-labelledby="mission-title">
        <div className="section-heading" data-reveal>
          <h2 id="mission-title">Our mission and vision</h2>
          <p className="muted">Shared with every parish of The Redeemed Christian Church of God.</p>
        </div>
        <ol className="mission-cards" data-stack>
          {MISSION.map((line, index) => (
            <li key={index} className="mission-card">
              <span className="mission-number" aria-hidden="true">
                {String(index + 1).padStart(2, '0')}
              </span>
              <p>{line}</p>
            </li>
          ))}
        </ol>
      </section>
    </>
  );
}
