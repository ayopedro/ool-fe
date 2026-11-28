import { Link } from 'react-router-dom'
import { useContent } from '../content/ContentContext'
import { youtubeEmbedUrl } from '../content/livestream'
import './WatchLive.css'

export function WatchLive() {
  const { content: { livestream } } = useContent()
  const embed = livestream.enabled ? youtubeEmbedUrl(livestream.url) : null
  return (
    <>
      <section className="watch-hero">
        <div className="watch-hero-inner">
          <div className="watch-intro">
            <h1>Worship with us, wherever you are.</h1>
            <p>Join the Oasis of Life family online for our services.</p>
          </div>
          {embed ? (
            <div className="watch-player">
              <iframe
                src={embed}
                title="Oasis of Life service on YouTube"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                allowFullScreen
                referrerPolicy="strict-origin-when-cross-origin"
              />
            </div>
          ) : (
            <div className="watch-offline">
              <h2>{livestream.enabled ? 'This stream can’t be played here.' : 'Livestream status is not connected yet.'}</h2>
              <p>{livestream.enabled ? 'The stream link is not a supported YouTube video link.' : 'The player will appear here when livestream settings are connected and the church enables the stream.'}</p>
              {livestream.enabled && <a className="watch-external" href={livestream.url} target="_blank" rel="noopener noreferrer">Open the saved stream <span className="external-note">(opens in a new tab)</span></a>}
            </div>
          )}
          {embed && <p className="watch-help">Having trouble with the player? <a href={livestream.url} target="_blank" rel="noopener noreferrer">Watch on YouTube <span className="external-note">(opens in a new tab)</span></a></p>}
        </div>
      </section>
      <section className="section watch-next">
        <div><h2>Stay connected throughout the week.</h2><p>Find service times, share a prayer request or explore messages.</p></div>
        <div className="watch-actions">
          <Link className="btn" to="/visit">Service times &amp; visiting</Link>
          <Link className="link" to="/prayer">Send a prayer request</Link>
          <Link className="link" to="/messages">Explore messages</Link>
        </div>
      </section>
    </>
  )
}
