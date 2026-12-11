import { Link } from 'react-router-dom';
import { churchLogo, communityPhoto } from '../../../common/data/homeContent';

export function AuthWelcome({ title, body }: { title: string; body: string }) {
  return (
    <div className="auth-welcome">
      <img className="auth-welcome-image" src={communityPhoto} alt="" />
      <span className="auth-glow auth-glow-one" aria-hidden="true" />
      <span className="auth-glow auth-glow-two" aria-hidden="true" />
      <Link to="/" className="auth-brand">
        <img src={churchLogo} alt="" width="56" height="56" />
        <span>
          Oasis of Life
          <small>A parish of The Redeemed Christian Church of God</small>
        </span>
      </Link>
      <div className="auth-welcome-copy">
        <p>OASIS OF LIFE · SOUTHAMPTON</p>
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
