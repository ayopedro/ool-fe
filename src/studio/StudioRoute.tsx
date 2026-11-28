import { lazy, Suspense } from 'react'
import { Link } from 'react-router-dom'
import { sanityConfigured } from '../content/sanity'
import './StudioPage.css'

const StudioPage = lazy(() => import('./StudioPage'))

export function StudioRoute() {
  if (!sanityConfigured) return <main className="studio-setup"><h1>Content editor</h1><p>The editor isn’t connected yet. Ask your site administrator to complete the setup described in the project README.</p><Link className="link" to="/admin/content">← Back to content</Link></main>
  return <Suspense fallback={<p role="status">Loading editor…</p>}><StudioPage /></Suspense>
}
