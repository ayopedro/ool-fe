import { Link } from 'react-router-dom'
import { useState } from 'react'
import { sampleOffers } from '../data/helpBank'
import './AdminDashboard.css'
import './HelpBank.css'
import '../components/AdminMemberRoles.css'

export function AdminHelpBank() {
  const [decisions, setDecisions] = useState<Record<string, string>>({})
  return (
    <div className="admin-page">
      <div className="admin-page-heading"><div><h1>Help Bank</h1><p>Coordinate practical help within the church community.</p></div><Link className="admin-outline-button" to="/portal/help-bank">View member preview →</Link></div>
      <p className="admin-access-notice">Help requests are intended only for designated Help Bank administrators and the pastor. This public preview is not private and contains no real requests.</p>
      <section className="admin-panel">
        <div className="admin-panel-heading"><div><h2>Help requests</h2><p>Example request · no personal information</p></div></div>
        <div className="admin-table-scroll" tabIndex={0} role="region" aria-label="Example help requests">
          <table className="admin-table"><thead><tr><th scope="col">Request</th><th scope="col">Status</th></tr></thead><tbody><tr><th scope="row">Example request for practical help</th><td>Sample</td></tr></tbody></table>
        </div>
      </section>
      <section className="admin-panel admin-help-offers">
        <div className="admin-panel-heading"><div><h2>Offers for review</h2><p>Choose an example decision. It is temporary, not saved or shared, and does not publish an offer.</p></div></div>
        <div className="admin-table-scroll" tabIndex={0} role="region" aria-label="Example item, service and room offers">
          <table className="admin-table"><thead><tr><th scope="col">Offer</th><th scope="col">Type</th><th scope="col">Category</th><th scope="col">Status</th><th scope="col">Decision preview</th></tr></thead><tbody>{sampleOffers.map((offer) => <tr key={offer.id}><th scope="row">{offer.title}</th><td>{offer.type}</td><td>{offer.category}</td><td>{offer.status} · sample</td><td>{offer.status === 'Pending review' ? <><select className="admin-review-select" aria-label={`Preview decision for ${offer.title}`} value={decisions[offer.id] ?? ''} onChange={(event) => setDecisions((current) => ({ ...current, [offer.id]: event.target.value }))}><option value="">Choose a decision</option><option>Approve</option><option>Request changes</option><option>Decline</option></select><p className="admin-review-status" aria-live="polite">{decisions[offer.id] ? `${decisions[offer.id]} selected · preview only` : 'No decision selected'}</p></> : '—'}</td></tr>)}</tbody></table>
        </div>
      </section>
      <section className="admin-panel admin-help-offers">
        <div className="admin-panel-heading"><div><h2>Pending offer details</h2><p>Review all photos and details before approval · sample content</p></div></div>
        <div className="admin-pending-offers">{sampleOffers.filter((offer) => offer.status === 'Pending review').map((offer) => <article key={offer.id}>
          <div className="admin-pending-details"><h3>{offer.title}</h3><p>{offer.type} · {offer.category}</p><p>{offer.description}</p>{offer.roomDetails && <p><strong>{offer.roomDetails.price}</strong> · {offer.roomDetails.location} · {offer.roomDetails.availability}</p>}</div>
          {offer.photos?.map((photo) => <img key={photo.src} src={photo.src} alt={photo.alt} loading="lazy" />)}
        </article>)}</div>
      </section>
    </div>
  )
}
