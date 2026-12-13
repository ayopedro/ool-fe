import { useEffect } from 'react';
import { Link, isRouteErrorResponse, useRouteError } from 'react-router-dom';
import { House, RotateCw } from 'lucide-react';
import { ErrorShell } from './ErrorShell';
import { NotFound } from './NotFound';

/** Shown in place of any page that crashes, instead of the router's developer screen. */
export function AppError() {
  const error = useRouteError();
  useEffect(() => {
    document.title = 'Something went wrong · Oasis of Life';
    console.error(error);
  }, [error]);

  if (isRouteErrorResponse(error) && error.status === 404) return <NotFound />;

  return (
    <ErrorShell titleId="app-error-title">
      <p className="not-found-eyebrow">Something went wrong</p>
      <h1 id="app-error-title">Sorry, this page didn&rsquo;t load properly.</h1>
      <p className="not-found-body">
        It&rsquo;s not something you did. Try loading the page again. If it keeps happening, please
        come back a little later.
      </p>
      <div className="not-found-actions">
        <button className="btn" type="button" onClick={() => window.location.reload()}>
          <RotateCw size={18} aria-hidden="true" />
          Try again
        </button>
        <Link className="btn btn-ghost" to="/" reloadDocument>
          <House size={18} aria-hidden="true" />
          Return to the website
        </Link>
      </div>
    </ErrorShell>
  );
}
