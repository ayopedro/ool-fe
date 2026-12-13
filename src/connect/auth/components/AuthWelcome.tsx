import { Link } from 'react-router-dom';
import { RouteMeta } from '../../../common/seo/RouteMeta';
import { communityPhoto, oasisLogoWhite } from '../../../common/data/homeContent';

export function AuthWelcome({ title, body }: { title: string; body: string }) {
  return (
    <div className="auth-welcome">
      <RouteMeta />
      <img className="auth-welcome-image" src={communityPhoto} alt="" />
      <Link to="/" className="auth-brand">
        <img src={oasisLogoWhite} alt="Oasis of Life" width="120" height="60" />
        <small>A parish of The Redeemed Christian Church of God</small>
      </Link>
      <div className="auth-welcome-copy">
        <h2>{title}</h2>
        <p>{body}</p>
      </div>
      <figure className="auth-verse">
        <blockquote>“For where two or three gather in my name, there am I with them.”</blockquote>
        <figcaption>Matthew 18:20</figcaption>
      </figure>
    </div>
  );
}
