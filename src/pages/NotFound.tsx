import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, House, MapPin } from 'lucide-react';
import { churchLogo, churchLogoAlt } from '../data/homeContent';
import './NotFound.css';

export function NotFound() {
  const navigate = useNavigate();
  return (
    <main className="not-found" id="main-content">
      <span className="not-found-orb not-found-orb-one" aria-hidden="true" />
      <span className="not-found-orb not-found-orb-two" aria-hidden="true" />
      <Link to="/" className="not-found-brand">
        <img src={churchLogo} alt={churchLogoAlt} width="48" height="48" />
        <span>
          Oasis of Life<small>Southampton · A parish of RCCG</small>
        </span>
      </Link>
      <section className="not-found-card" aria-labelledby="not-found-title">
        <div className="not-found-code" aria-hidden="true">
          <span>4</span>
          <span className="not-found-logo">
            <img src={churchLogo} alt="" width="100" height="100" />
          </span>
          <span>4</span>
        </div>
        <p className="not-found-eyebrow">Page not found</p>
        <h1 id="not-found-title">
          Jesus came to seek the lost.
          <br />
          <em>This page, though, is just missing.</em>
        </h1>
        <p className="not-found-body">
          The Good Shepherd leaves the ninety-nine to find the one that wandered away. You
          haven&apos;t wandered from Him, you&apos;ve only wandered onto the wrong page. Let&apos;s
          get you back to the flock.
        </p>
        <figure className="not-found-verse">
          <blockquote>“For the Son of Man came to seek and to save the lost.”</blockquote>
          <figcaption>Luke 19:10</figcaption>
        </figure>
        <div className="not-found-actions">
          <Link className="btn" to="/">
            <House size={18} aria-hidden="true" />
            Return to the website
          </Link>
          <button className="btn btn-ghost" type="button" onClick={() => navigate(-1)}>
            <ArrowLeft size={18} aria-hidden="true" />
            Go back
          </button>
        </div>
        <p className="not-found-help">
          <MapPin size={15} aria-hidden="true" />
          Looking for us in person? <Link to="/visit">Plan your visit</Link>
        </p>
      </section>
    </main>
  );
}
