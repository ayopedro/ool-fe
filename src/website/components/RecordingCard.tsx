import { Link } from 'react-router-dom';
import { Download, PlayCircle } from 'lucide-react';
import { formatEventDate } from '../../common/content/events';
import { downloadUrl, RECORDING_CATEGORIES } from '../content/recordings';
import type { Entry } from '../../common/content/schema';

/** One sermon or recording: listen in place, watch, or download. */
export function RecordingCard({ video }: { video: Entry }) {
  return (
    <article>
      {video.image && <img src={video.image} alt="" loading="lazy" />}
      <div>
        <p className="media-meta">
          {[RECORDING_CATEGORIES[video.category] ?? 'Recording', video.speaker]
            .filter(Boolean)
            .join(' · ')}{' '}
          · <time dateTime={video.date}>{formatEventDate(video.date)}</time>
        </p>
        <h3>{video.title}</h3>
        {video.series && <p className="media-series">{video.series}</p>}
        {video.description && <p>{video.description}</p>}
        {video.audioUrl && (
          <audio className="media-audio" controls preload="none" src={video.audioUrl}>
            <a href={video.audioUrl}>Listen</a>
          </audio>
        )}
        <div className="media-actions">
          {(video.url || video.videoUrl) && (
            <Link className="btn btn-small" to={`/messages/recordings/${video.id}`}>
              <PlayCircle size={16} aria-hidden="true" />
              Watch
            </Link>
          )}
          {video.audioUrl && (
            <a
              className="btn btn-ghost btn-small"
              href={downloadUrl(video.audioUrl, video.title, 'audio')}
              download
            >
              <Download size={16} aria-hidden="true" />
              Download audio
            </a>
          )}
          {video.videoUrl && (
            <a
              className="btn btn-ghost btn-small"
              href={downloadUrl(video.videoUrl, video.title, 'video')}
              download
            >
              <Download size={16} aria-hidden="true" />
              Download video
            </a>
          )}
        </div>
      </div>
    </article>
  );
}
