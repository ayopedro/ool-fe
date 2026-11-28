import './ChurchPages.css'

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
