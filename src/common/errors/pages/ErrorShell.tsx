import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { churchLogo, churchLogoAlt } from '../../data/homeContent';
import './NotFound.css';

/** The full-page frame for 404, 403 and errors: the brand, a "4·4" style code with the logo as the 0 (none for errors), and a card. */
export function ErrorShell({
  code,
  titleId,
  children,
}: {
  code?: '404' | '403';
  titleId: string;
  children: ReactNode;
}) {
  return (
    <main className="not-found" id="main-content">
      <Link to="/" className="not-found-brand">
        <img src={churchLogo} alt={churchLogoAlt} width="48" height="48" />
        <span>
          Oasis of Life<small>Southampton · A parish of RCCG</small>
        </span>
      </Link>
      <section className="not-found-card" aria-labelledby={titleId}>
        {code && (
          <div className="not-found-code" aria-hidden="true">
            <span>{code[0]}</span>
            <span className="not-found-logo">
              <img src={churchLogo} alt="" width="100" height="100" />
            </span>
            <span>{code[2]}</span>
          </div>
        )}
        {children}
      </section>
    </main>
  );
}
