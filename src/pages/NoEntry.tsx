import { Link } from 'react-router-dom';
import { House, Users } from 'lucide-react';
import { churchLogo, churchLogoAlt } from '../data/homeContent';
import './NotFound.css';

/** Shown to someone signed in without access to the church workspace. */
export function NoEntry({ name }: { name?: string | null }) {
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
      <section className="not-found-card" aria-labelledby="no-entry-title">
        <div className="not-found-code" aria-hidden="true">
          <span>4</span>
          <span className="not-found-logo">
            <img src={churchLogo} alt="" width="100" height="100" />
          </span>
          <span>3</span>
        </div>
        <p className="not-found-eyebrow">No entry</p>
        <h1 id="no-entry-title">
          Only the high priest went behind the veil.
          <br />
          <em>This room is for the church admin team.</em>
        </h1>
        <p className="not-found-body">
          In the tabernacle, the Most Holy Place was set apart for those appointed to serve there.
          This workspace is set apart too, for the people who look after the church behind the
          scenes. {name ? `You're signed in as ${name}, but your account isn't one of them. ` : ''}
          If you think it should be, ask a church administrator.
        </p>
        <figure className="not-found-verse">
          <blockquote>
            “We have boldness to enter the Holiest by the blood of Jesus, by a new and living way
            which He consecrated for us, through the veil.”
          </blockquote>
          <figcaption>Hebrews 10:19-20</figcaption>
        </figure>
        <p className="not-found-body no-entry-note">
          The way to God is open to everyone. Only this page is closed.
        </p>
        <div className="not-found-actions">
          <Link className="btn" to="/portal">
            <Users size={18} aria-hidden="true" />
            Go to Oasis Connect
          </Link>
          <Link className="btn btn-ghost" to="/">
            <House size={18} aria-hidden="true" />
            Return to the website
          </Link>
        </div>
      </section>
    </main>
  );
}
