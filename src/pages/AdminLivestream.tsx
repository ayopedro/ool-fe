import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useContent } from '../content/ContentContext'
import './AdminLivestream.css'

export function AdminLivestream() {
  const { content: { livestream } } = useContent()
  const [url, setUrl] = useState(livestream.url)
  const [enabled, setEnabled] = useState(livestream.enabled)

  return (
    <div className="livestream-settings">
      <h1>Livestream</h1>
      <p className="livestream-intro">Add the YouTube video or livestream link to show the service on the church website. Turn it on when worship begins and off afterwards.</p>
      <p className="cms-notice">Preview only: settings cannot be saved or published until the backend is connected.</p>
      <form className="livestream-form" onSubmit={(event) => event.preventDefault()}>
        <label htmlFor="stream-url">Livestream link</label>
        <p id="stream-hint" className="muted small">Use a YouTube watch, live or share link for a specific video. YouTube must allow embedding for that stream.</p>
        <input id="stream-url" type="url" value={url} onChange={(event) => setUrl(event.target.value)} placeholder="https://www.youtube.com/watch?v=..." aria-describedby="stream-hint" />
        <label className="livestream-toggle">
          <input type="checkbox" checked={enabled} onChange={(event) => setEnabled(event.target.checked)} />
          <span><strong>Show “Join us live”</strong><span className="muted small">Display the banner and player on the public site.</span></span>
        </label>
        <button className="btn" type="submit" disabled>Save settings</button>
        <Link className="link" to="/live">View the watch page</Link>
      </form>
    </div>
  )
}
