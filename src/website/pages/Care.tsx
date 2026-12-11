import { Link } from 'react-router-dom';
import { ChurchPhoneLink } from '../../common/settings/components/ChurchPhone';
import '../../common/site/pages/ChurchPages.css';
import './Care.css';
import { HandHeart, Handshake, MessageCircleHeart } from 'lucide-react';

export function Care() {
  return (
    <>
      <div className="church-page-hero" data-eyebrow="Care">
        <h1>We&apos;re here for each other.</h1>
        <p>Find a way to ask for support or offer your time.</p>
      </div>
      <section className="section care-options">
        <article>
          <span aria-hidden="true">
            <MessageCircleHeart size={26} />
          </span>
          <h2>Talk to someone</h2>
          <p>Ask the church about counselling and support.</p>
          <Link className="link" to="/counselling">
            Request support
          </Link>
        </article>
        <article>
          <span aria-hidden="true">
            <HandHeart size={26} />
          </span>
          <h2>Ask for prayer</h2>
          <p>Find out how to share a request with the prayer team.</p>
          <Link className="link" to="/prayer">
            Prayer requests
          </Link>
        </article>
        <article>
          <span aria-hidden="true">
            <Handshake size={26} />
          </span>
          <h2>Serve together</h2>
          <p>Discover departments and ask the church how you can help.</p>
          <Link className="link" to="/departments">
            Explore departments
          </Link>
        </article>
      </section>
      <section className="section care-note">
        <h2>Privacy and safeguarding</h2>
        <p>
          Our{' '}
          <Link className="link" to="/privacy">
            privacy policy
          </Link>{' '}
          explains how we look after what you share with us. For safeguarding concerns, or to find
          the right person to speak to, please contact the church.
        </p>
        <ChurchPhoneLink line="care" className="link">
          Contact the church
        </ChurchPhoneLink>
      </section>
    </>
  );
}
