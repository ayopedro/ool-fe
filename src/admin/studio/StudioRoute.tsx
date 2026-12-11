import { lazy, Suspense } from 'react';
import { Loading } from '../../common/components/Loading';
import { Link } from 'react-router-dom';
import { sanityConfigured } from '../../common/content/sanity';
import './StudioPage.css';

const StudioPage = lazy(() => import('./StudioPage'));

export function StudioRoute() {
  if (!sanityConfigured)
    return (
      <main className="studio-setup">
        <h1>Content editor</h1>
        <p>
          The editor isn&rsquo;t connected yet. Ask your site administrator to complete the setup
          described in the project README.
        </p>
        <Link className="link" to="/">
          ← Back to the website
        </Link>
      </main>
    );
  return (
    <Suspense fallback={<Loading>Loading editor…</Loading>}>
      <StudioPage />
    </Suspense>
  );
}
