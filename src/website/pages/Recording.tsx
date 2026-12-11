import { Link, Navigate, useParams } from 'react-router-dom';
import { useContent } from '../../common/content/ContentContext';
import { formatEventDate } from '../../common/content/events';
import { downloadUrl, RECORDING_CATEGORIES } from '../content/recordings';
import { Download } from 'lucide-react';
import { isStreamUrl, youtubeEmbedUrl } from '../../common/content/livestream';
import { NewTabIndicator } from '../../common/components/NewTabIndicator';
import './Media.css';

export function Recording() {
  const { id } = useParams();
  const {
    content: { recordings },
  } = useContent();
  const recording = recordings.find((item) => item.id === id);
  if (!recording) return <Navigate to="/messages" replace />;
  const embed = youtubeEmbedUrl(recording.url);
  return (
    <article className="section page-top recording">
      <Link className="link" to="/messages">
        All messages
      </Link>
      <h1>{recording.title}</h1>
      <p className="media-meta">
        {[RECORDING_CATEGORIES[recording.category] ?? '', recording.speaker, recording.series]
          .filter(Boolean)
          .join(' · ')}
        {recording.category || recording.speaker || recording.series ? ' · ' : ''}
        <time dateTime={recording.date}>{formatEventDate(recording.date)}</time>
      </p>
      {embed ? (
        <iframe
          className="recording-player"
          src={embed}
          title={recording.title}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          allowFullScreen
          referrerPolicy="strict-origin-when-cross-origin"
        />
      ) : recording.videoUrl ? (
        <video
          className="recording-player"
          controls
          preload="metadata"
          src={recording.videoUrl}
          poster={recording.image || undefined}
        />
      ) : (
        !recording.audioUrl && (
          <p>This recording cannot be played here. Please contact the church for a working link.</p>
        )
      )}
      {recording.audioUrl && (
        <audio className="media-audio" controls preload="none" src={recording.audioUrl} />
      )}
      {(recording.audioUrl || recording.videoUrl) && (
        <div className="media-actions">
          {recording.audioUrl && (
            <a
              className="btn btn-ghost btn-small"
              href={downloadUrl(recording.audioUrl, recording.title, 'audio')}
              download
            >
              <Download size={16} aria-hidden="true" />
              Download audio
            </a>
          )}
          {recording.videoUrl && (
            <a
              className="btn btn-ghost btn-small"
              href={downloadUrl(recording.videoUrl, recording.title, 'video')}
              download
            >
              <Download size={16} aria-hidden="true" />
              Download video
            </a>
          )}
        </div>
      )}
      {recording.description && <p>{recording.description}</p>}
      {isStreamUrl(recording.url) && (
        <a className="link" href={recording.url} target="_blank" rel="noopener noreferrer">
          Open recording <NewTabIndicator />
        </a>
      )}
    </article>
  );
}
