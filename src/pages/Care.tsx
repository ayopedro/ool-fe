import { Link } from 'react-router-dom'
import './ChurchPages.css'
import './Care.css'

export function Care() {
  return (
    <>
      <div className="church-page-hero"><h1>We’re here for each other.</h1><p>Find a way to ask for support or offer your time.</p></div>
      <section className="section care-options">
        <article><span aria-hidden="true">💬</span><h2>Talk to someone</h2><p>For pastoral support or questions about care, call the church and ask to speak with the team.</p><a className="link" href="tel:+442382549777">Call the church</a></article>
        <article><span aria-hidden="true">🙏</span><h2>Ask for prayer</h2><p>Find out how to share a request with the prayer team.</p><Link className="link" to="/prayer">Prayer requests</Link></article>
        <article><span aria-hidden="true">🤝</span><h2>Serve together</h2><p>Discover departments and ask the church how you can help.</p><Link className="link" to="/departments">Explore departments</Link></article>
      </section>
      <section className="section care-note">
        <h2>Privacy and safeguarding</h2>
        <p>Contact the church for its current privacy and safeguarding policies and the appropriate person to speak to. Please do not submit sensitive information through this preview.</p>
        <a className="link" href="tel:+442382549777">Contact the church</a>
      </section>
    </>
  )
}
