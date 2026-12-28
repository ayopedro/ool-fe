import { Link } from 'react-router-dom';
import { worshipPhoto } from '../../common/data/homeContent';
import './HomeContent.css';

/** Who we are, with the church's mission. */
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
        <h3 className="church-story-mission">Our mission</h3>
        <ol className="mission">
          <li>To make heaven.</li>
          <li>To take as many people with us.</li>
          <li>To accomplish No. 1 above, holiness will be our lifestyle.</li>
        </ol>
        <Link className="link" to="/about">
          About our church
        </Link>
      </div>
    </section>
  );
}
