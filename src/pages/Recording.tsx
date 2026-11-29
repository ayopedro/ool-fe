import { Link, Navigate, useParams } from 'react-router-dom'
import { useContent } from '../content/ContentContext'
import { formatEventDate } from '../content/events'
import { isStreamUrl, youtubeEmbedUrl } from '../content/livestream'
import { NewTabIndicator } from '../components/NewTabIndicator'
import './Media.css'

export function Recording() {
  const { id } = useParams()
  const { content: { recordings } } = useContent()
  const recording = recordings.find((item) => item.id === id)
  if (!recording) return <Navigate to="/messages" replace />
  const embed = youtubeEmbedUrl(recording.url)
  return (
    <article className="section page-top recording">
      <Link className="link" to="/messages">All messages</Link>
      <h1>{recording.title}</h1>
      <p className="media-meta"><time dateTime={recording.date}>{formatEventDate(recording.date)}</time></p>
      {embed ? <iframe className="recording-player" src={embed} title={recording.title} allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowFullScreen referrerPolicy="strict-origin-when-cross-origin" /> : <p>This recording cannot be played here. Please contact the church for a working link.</p>}
      <p>{recording.description}</p>
      {isStreamUrl(recording.url) && <a className="link" href={recording.url} target="_blank" rel="noopener noreferrer">Open recording <NewTabIndicator /></a>}
    </article>
  )
}
