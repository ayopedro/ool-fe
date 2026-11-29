import { Link } from 'react-router-dom'
import { useState } from 'react'
import { Check, Copy, Landmark } from 'lucide-react'
import { useChurchSettings } from '../settings/church'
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

/** Copies one bank detail, with a short confirmation. */
function CopyDetail({ label, value }: { label: string; value: string }) {
  const [copied, setCopied] = useState(false)
  return <div className="give-detail">
    <dt>{label}</dt>
    <dd><span>{value}</span>
      <button type="button" aria-label={`Copy ${label.toLowerCase()}`} title="Copy" onClick={() => {
        void navigator.clipboard?.writeText(value).then(() => { setCopied(true); window.setTimeout(() => setCopied(false), 1600) }).catch(() => undefined)
      }}>{copied ? <Check size={15} aria-hidden="true" /> : <Copy size={15} aria-hidden="true" />}<span className="sr-only">{copied ? 'Copied' : ''}</span></button>
    </dd>
  </div>
}

export function Give() {
  const settings = useChurchSettings()
  const accounts = settings?.givingAccounts ?? []
  return (
    <>
      <div className="church-page-hero" data-eyebrow="Giving"><h1>Give with purpose.</h1><p>Support the life and work of the church.</p></div>
      <section className="section give-page">
        <div className="give-intro">
          <h2>Giving to Oasis of Life</h2>
          <p>Thank you for giving. Every gift helps us worship together, care for families in need and share the love of Jesus across Southampton.</p>
          <blockquote className="give-verse">“Each of you should give what you have decided in your heart to give, not reluctantly or under compulsion, for God loves a cheerful giver.” <cite>2 Corinthians 9:7</cite></blockquote>
        </div>
        {settings === null ? <p role="status">Loading giving details…</p> : accounts.length === 0
          ? <div className="connect-panel"><h3>Talk to the church</h3><p>We’ll help you find a way to give.</p><a className="btn" href="tel:+442382549777">Call {churchPhone}</a><a className="link" href="mailto:info@rccgsouthampton.org?subject=Giving%20enquiry">Email about giving</a></div>
          : <div className="give-accounts">
            {accounts.map((account, index) => <article className="give-account" key={`${account.label}-${index}`}>
              <h3><Landmark size={18} aria-hidden="true" />{account.label}</h3>
              <dl>
                <CopyDetail label="Account name" value={account.accountName} />
                {account.bank && <div className="give-detail"><dt>Bank</dt><dd><span>{account.bank}</span></dd></div>}
                {account.sortCode && <CopyDetail label="Sort code" value={account.sortCode} />}
                {account.accountNumber && <CopyDetail label="Account number" value={account.accountNumber} />}
                {account.reference && <CopyDetail label="Reference" value={account.reference} />}
              </dl>
              {account.note && <p className="give-note">{account.note}</p>}
            </article>)}
            <p className="give-help">Questions about giving? Call <a className="link" href="tel:+442382549777">{churchPhone}</a> or <a className="link" href="mailto:info@rccgsouthampton.org?subject=Giving%20enquiry">email the church</a>.</p>
          </div>}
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
