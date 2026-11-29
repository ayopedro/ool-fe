import { Link } from 'react-router-dom'
import { useState } from 'react'
import { useContent } from '../content/ContentContext'
import { NewTabIndicator } from '../components/NewTabIndicator'
import { PublicTestimonies } from './Testimonies'
import './ChurchPages.css'

export function Testimony() {
  return (
    <>
      <div className="church-page-hero" data-eyebrow="Testimonies">
        <h1>Share your testimony.</h1>
        <p>Share what God has done in your life with the church.</p>
      </div>
      <section className="section connect-layout">
        <div>
          <h2>Tell us your story</h2>
          <p>We’d love to hear what God has done in your life. Share your story through the member portal.</p>
          <Link className="link" to="/portal/testimony">Share through the member portal</Link>
        </div>
        <div className="connect-panel">
          <h3>Share your testimony</h3>
          <p>Create an account, then sign in and choose “Share a testimony” in the member portal. The church reviews each story before it is published.</p>
          <Link className="btn" to="/signup">Create an account</Link>
          <Link className="link" to="/portal/testimony">Already have an account? Sign in to share</Link>
        </div>
      </section>
      <PublicTestimonies />
    </>
  )
}

export function Give() {
  return (
    <>
      <div className="church-page-hero" data-eyebrow="Giving"><h1>Give with purpose.</h1><p>Support the life and work of the church.</p></div>
      <section className="section connect-layout">
        <div><h2>Giving to Oasis of Life</h2><p>Thank you for considering a gift. Please contact the church for current giving options and details.</p></div>
        <div className="connect-panel"><h3>Talk to the church</h3><p>We’ll help you find a way to give.</p><a className="btn" href="tel:+442382549777">Call {churchPhone}</a><a className="link" href="mailto:info@rccgsouthampton.org?subject=Giving%20enquiry">Email about giving</a></div>
      </section>
    </>
  )
}
const churchPhone = '+44 (0) 2382549777'

export function Resources() {
  const { content: { hymns, declarations } } = useContent()
  const [query, setQuery] = useState('')
  const search = query.trim().toLocaleLowerCase()
  const matchingHymns = hymns.filter((hymn) => hymn.title.toLocaleLowerCase().includes(search))
  const matchingDeclarations = declarations.filter((item) => `${item.title} ${item.body}`.toLocaleLowerCase().includes(search))
  return (
    <>
      <div className="church-page-hero" data-eyebrow="Resources"><h1>Faith for every day.</h1><p>Make space for worship and reflection wherever you are.</p></div>
      <div className="section resource-search">
        <label>Search hymns and declarations<input type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search by title or word" /></label>
        <p className="muted small" role="status">{matchingHymns.length} hymns and {matchingDeclarations.length} declarations found</p>
      </div>
      <section className="section resource-grid">
        <div><h2>Hymnal</h2>
          {matchingHymns.length ? matchingHymns.map((hymn) => <p className="resource-item" key={hymn.id}><a className="link" href={hymn.url} target="_blank" rel="noopener noreferrer">{hymn.title} <NewTabIndicator /></a></p>) : <p>{hymns.length ? 'No hymns match your search.' : 'The church’s hymnal links will appear here once they are added.'}</p>}
        </div>
        <div><h2>Declarations</h2>
          {matchingDeclarations.length ? matchingDeclarations.map((item) => <article className="resource-item" key={item.id}><h3>{item.title}</h3><p className="resource-text">{item.body}</p></article>) : <p>{declarations.length ? 'No declarations match your search.' : 'The church’s declarations will appear here once they are added.'}</p>}
        </div>
      </section>
      <section className="section resource-end"><p>Looking for a community to grow with?</p><Link className="link" to="/groups">Explore groups</Link></section>
    </>
  )
}
