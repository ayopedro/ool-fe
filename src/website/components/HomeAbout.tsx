import { Link } from 'react-router-dom';
import { worshipPhoto } from '../../common/data/homeContent';
import './HomeContent.css';

/** Who we are, with the RCCG mission and vision statement. */
export function HomeAbout() {
  return (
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
          worshipping in Southampton since June 2006. We love the Lord and we love each other. Come
          and celebrate Jesus Christ with us.
        </p>
        <h3 className="church-story-mission">Our mission and vision</h3>
        <p className="church-story-source">
          Shared with every parish of The Redeemed Christian Church of God.
        </p>
        <ol className="mission">
          <li>It is our goal to make heaven.</li>
          <li>It is our goal to take as many people as possible with us.</li>
          <li>
            In order to take as many people as possible with us, we will plant churches within five
            minutes walking distance in every city and town of developing countries, and within five
            minutes driving distance in every city and town of developed countries.
          </li>
          <li>
            We will pursue these objectives until every nation in the world is reached for the Lord
            Jesus Christ.
          </li>
        </ol>
        <Link className="link" to="/about">
          About our church
        </Link>
      </div>
    </section>
  );
}
