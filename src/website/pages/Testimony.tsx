import { Link } from 'react-router-dom';
import { PublicTestimonies } from '../testimonies/pages/Testimonies';
import '../../common/site/pages/ChurchPages.css';

export function Testimony() {
  return (
    <>
      <div className="church-page-hero" data-eyebrow="Testimonies">
        <h1>Share your testimony.</h1>
        <p>Share what God has done in your life with the church.</p>
      </div>
      <section className="section connect-layout">
        <div>
          <h2>Tell us your story</h2>
          <p>
            We&apos;d love to hear what God has done in your life. Share your story through Oasis
            Connect.
          </p>
          <Link className="link" to="/portal/testimony">
            Share through Oasis Connect
          </Link>
        </div>
        <div className="connect-panel">
          <h3>Share your testimony</h3>
          <p>
            Create an account, then sign in and choose “Share a testimony” in Oasis Connect. The
            church reviews each story before it is published.
          </p>
          <Link className="btn" to="/signup">
            Create an account
          </Link>
          <Link className="link" to="/portal/testimony">
            Already have an account? Sign in to share
          </Link>
        </div>
      </section>
      <PublicTestimonies />
    </>
  );
}
