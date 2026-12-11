import { Link } from 'react-router-dom';
import { worshipPhoto } from '../../common/data/homeContent';
import '../../common/site/pages/ChurchPages.css';

export function About() {
  return (
    <>
      <div className="church-page-hero" data-eyebrow="About us">
        <h1>A place to belong.</h1>
        <p>Get to know the heart of Oasis of Life Southampton.</p>
      </div>
      <section className="section split about-story">
        <div>
          <h2>Our church family</h2>
          <p>
            Oasis of Life is a parish of the Redeemed Christian Church of God, serving Southampton
            since 2006. We are an international, multicultural church family.
          </p>
          <p>
            Our vision is to share the love of Christ and help people grow as disciples who make a
            difference in their communities.
          </p>
          <p>Our values include consecration, service, excellence, compassion and tenacity.</p>
          <Link className="link" to="/pastors">
            Meet our leaders
          </Link>
        </div>
        <img
          className="about-image"
          src={worshipPhoto}
          alt="The Oasis of Life congregation worshipping together"
          loading="lazy"
        />
      </section>
      <section className="section about-invitation">
        <h2>Come and meet us.</h2>
        <p>There&apos;s a place for you in the family.</p>
        <Link className="btn" to="/visit">
          Plan your first visit
        </Link>
      </section>
    </>
  );
}
