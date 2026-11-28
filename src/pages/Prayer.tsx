import { useState } from 'react'
import { PreviewReactions } from '../components/PreviewReactions'
import './ChurchPages.css'
import './Prayer.css'

export function PrayerRequest() {
  return (
    <>
      <div className="church-page-hero">
        <h1>How can we pray with you?</h1>
        <p>We would love to stand with you in prayer.</p>
      </div>
      <section className="section connect-layout">
        <div>
          <h2>Share a prayer request</h2>
          <p>Speak to the church about how we can pray with you.</p>
        </div>
        <div className="connect-panel">
          <h3>Talk to someone</h3>
          <p>Call the church to share your request.</p>
          <a className="btn" href="tel:+442382549777">Call +44 (0) 2382549777</a>
        </div>
      </section>
    </>
  )
}

export function PrayerWall() {
  const [reaction, setReaction] = useState<string | null>(null)
  return (
    <div className="prayer-wall">
      <h1>Prayer wall</h1>
      <p className="prayer-wall-intro">A space intended for the prayer team to see private requests.</p>
      <div className="prayer-demo-notice">
        <strong>Sample content only.</strong>
        <p>This preview is not private or connected to real submissions. Reactions are temporary and not shared. A backend and access controls are required before accepting requests.</p>
      </div>
      <div className="prayer-wall-list">
        <article className="prayer-wall-item">
          <div className="prayer-wall-heading"><strong>Example request</strong><span>To pray for</span></div>
          <p>Please pray for our community. This is sample text.</p>
          <PreviewReactions reactions={[{ emoji: '🙏', label: 'Prayer' }, { emoji: '❤️', label: 'Care' }]} selected={reaction} onChange={setReaction} />
        </article>
      </div>
    </div>
  )
}
