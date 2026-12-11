import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, House, MapPin } from 'lucide-react';
import { ErrorShell } from './ErrorShell';

export function NotFound() {
  const navigate = useNavigate();
  return (
    <ErrorShell code="404" titleId="not-found-title">
      <p className="not-found-eyebrow">Page not found</p>
      <h1 id="not-found-title">
        Jesus came to seek the lost.
        <br />
        <em>This page, though, is just missing.</em>
      </h1>
      <p className="not-found-body">
        The Good Shepherd leaves the ninety-nine to find the one that wandered away. You
        haven&rsquo;t wandered from Him, you&rsquo;ve only wandered onto the wrong page. Let&rsquo;s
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
    </ErrorShell>
  );
}
