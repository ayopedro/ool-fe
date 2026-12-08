import { Link } from 'react-router-dom';
import { House, Users } from 'lucide-react';
import { ErrorShell } from './ErrorShell';

/** Shown to someone signed in without access to the church workspace. */
export function NoEntry({ name }: { name?: string | null }) {
  return (
    <ErrorShell code="403" titleId="no-entry-title">
      <p className="not-found-eyebrow">No entry</p>
      <h1 id="no-entry-title">
        Only the high priest went behind the veil.
        <br />
        <em>This room is for the church admin team.</em>
      </h1>
      <p className="not-found-body">
        In the tabernacle, the Most Holy Place was set apart for those appointed to serve there.
        This workspace is set apart too, for the people who look after the church behind the scenes.{' '}
        {name ? `You’re signed in as ${name}, but your account isn’t one of them. ` : ''}
        If you think it should be, ask a church administrator.
      </p>
      <figure className="not-found-verse">
        <blockquote>
          “We have boldness to enter the Holiest by the blood of Jesus, by a new and living way
          which He consecrated for us, through the veil.”
        </blockquote>
        <figcaption>Hebrews 10:19–20</figcaption>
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
    </ErrorShell>
  );
}
