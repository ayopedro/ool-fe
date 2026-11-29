import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useContent } from '../content/ContentContext'
import { EditorialStatus } from '../components/EditorialStatus'
import { formatEventDate } from '../content/events'
import './Media.css'

export function Media() {
  const { content: { posts, recordings }, richBodies, editorialStatus } = useContent()
  const [query, setQuery] = useState('')
  const search = query.trim().toLocaleLowerCase()
  const results = posts.filter((post) => `${post.title} ${post.excerpt}`.toLocaleLowerCase().includes(search))
  const videos = recordings.filter((video) => `${video.title} ${video.description}`.toLocaleLowerCase().includes(search))
  return (
    <>
      <div className="church-page-hero" data-eyebrow="Messages"><h1>Messages for the journey.</h1><p>Explore messages from Oasis of Life, wherever you are.</p></div>
      <section className="section media-library">
        <div className="media-intro">
          <div><h2>Listen, watch and read.</h2><p>Explore the church’s published articles and recordings.</p></div>
          <Link className="btn" to="/live">Watch online</Link>
        </div>
        <label className="media-search">Search messages<input type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search by title or topic" /></label>
        <p className="media-count" role="status">{results.length + videos.length} {results.length + videos.length === 1 ? 'message' : 'messages'} found</p>
        <h3>Recordings</h3>
        {videos.length ? <div className="media-list">{videos.map((video) => (
          <article key={video.id}>
            {video.image && <img src={video.image} alt="" loading="lazy" />}
            <div><p className="media-meta">Video · <time dateTime={video.date}>{formatEventDate(video.date)}</time></p>
              <h3>{video.title}</h3><p>{video.description}</p><Link className="link" to={`/messages/recordings/${video.id}`}>Watch recording</Link>
            </div>
          </article>
        ))}</div> : <p className="muted">{recordings.length ? 'No recordings match your search.' : 'Recordings will appear here when the church adds them.'}</p>}
        <h3 className="media-section-title">Articles</h3>
        <EditorialStatus />
        <div className="media-list">
          {results.map((post) => (
            <article key={post.id}>
              {post.image && <img src={post.image} alt={post.imageAlt || ''} loading="lazy" />}
              <div><p className="media-meta">Article · <time dateTime={post.date}>{formatEventDate(post.date)}</time></p>
                <h3>{post.title}</h3><p>{post.excerpt}</p>
                <Link className="link" to={post.body || richBodies[`posts/${post.id}`] || !post.url ? `/posts/${post.id}` : post.url}>Read message</Link>
              </div>
            </article>
          ))}
        </div>
        {results.length === 0 && editorialStatus !== 'loading' && editorialStatus !== 'error' && <p>{posts.length ? 'No articles match your search.' : 'Articles will appear here when the church adds them.'}</p>}
      </section>
    </>
  )
}
