import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useContent } from '../../content/ContentContext';
import { EditorialStatus } from '../components/EditorialStatus';
import { formatEventDate } from '../../content/events';
import {
  downloadUrl,
  filterRecordings,
  optionsFor,
  RECORDING_CATEGORIES,
} from '../../content/recordings';
import type { RecordingFilters } from '../../content/recordings';
import { Download, Headphones, PlayCircle } from 'lucide-react';
import './Media.css';

export function Media() {
  const {
    content: { posts, recordings },
    richBodies,
    editorialStatus,
  } = useContent();
  const [query, setQuery] = useState('');
  const [filters, setFilters] = useState<Omit<RecordingFilters, 'query'>>({
    format: '',
    category: '',
    speaker: '',
    series: '',
  });
  const search = query.trim().toLocaleLowerCase();
  const results =
    filters.format || filters.category || filters.speaker || filters.series
      ? []
      : posts.filter((post) =>
          `${post.title} ${post.excerpt}`.toLocaleLowerCase().includes(search),
        );
  const videos = filterRecordings(recordings, { ...filters, query });
  const speakers = optionsFor(recordings, 'speaker');
  const series = optionsFor(recordings, 'series');
  const categories = optionsFor(recordings, 'category');
  const filtered = Boolean(filters.format || filters.category || filters.speaker || filters.series);
  const setFilter = (key: keyof typeof filters, value: string) =>
    setFilters((current) => ({ ...current, [key]: value }));
  return (
    <>
      <div className="church-page-hero" data-eyebrow="Messages">
        <h1>Messages for the journey.</h1>
        <p>Explore messages from Oasis of Life, wherever you are.</p>
      </div>
      <section className="section media-library">
        <div className="media-intro">
          <div>
            <h2>Listen, watch and read.</h2>
            <p>Explore the church&apos;s published articles and recordings.</p>
          </div>
          <Link className="btn" to="/live">
            Watch online
          </Link>
        </div>
        <div className="media-filters">
          <label className="media-search">
            Search messages
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search by title, speaker or topic"
            />
          </label>
          {recordings.length > 0 && (
            <>
              <div className="media-format" role="group" aria-label="Show">
                {(
                  [
                    ['', 'Everything'],
                    ['audio', 'Audio'],
                    ['video', 'Video'],
                  ] as const
                ).map(([value, label]) => (
                  <button
                    key={label}
                    type="button"
                    aria-pressed={filters.format === value}
                    onClick={() => setFilter('format', value)}
                  >
                    {value === 'audio' ? (
                      <Headphones size={15} aria-hidden="true" />
                    ) : value === 'video' ? (
                      <PlayCircle size={15} aria-hidden="true" />
                    ) : null}
                    {label}
                  </button>
                ))}
              </div>
              {categories.length > 1 && (
                <label>
                  Type
                  <select
                    value={filters.category}
                    onChange={(event) => setFilter('category', event.target.value)}
                  >
                    <option value="">All types</option>
                    {categories.map((value) => (
                      <option key={value} value={value}>
                        {RECORDING_CATEGORIES[value] ?? value}
                      </option>
                    ))}
                  </select>
                </label>
              )}
              {speakers.length > 1 && (
                <label>
                  Speaker
                  <select
                    value={filters.speaker}
                    onChange={(event) => setFilter('speaker', event.target.value)}
                  >
                    <option value="">All speakers</option>
                    {speakers.map((value) => (
                      <option key={value}>{value}</option>
                    ))}
                  </select>
                </label>
              )}
              {series.length > 0 && (
                <label>
                  Series
                  <select
                    value={filters.series}
                    onChange={(event) => setFilter('series', event.target.value)}
                  >
                    <option value="">All series</option>
                    {series.map((value) => (
                      <option key={value}>{value}</option>
                    ))}
                  </select>
                </label>
              )}
              {filtered && (
                <button
                  className="media-clear"
                  type="button"
                  onClick={() =>
                    setFilters({
                      format: '',
                      category: '',
                      speaker: '',
                      series: '',
                    })
                  }
                >
                  Clear filters
                </button>
              )}
            </>
          )}
        </div>
        <p className="media-count" role="status">
          {results.length + videos.length}{' '}
          {results.length + videos.length === 1 ? 'message' : 'messages'} found
        </p>
        <h3>Recordings</h3>
        {videos.length ? (
          <div className="media-list">
            {videos.map((video) => (
              <article key={video.id}>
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
            ))}
          </div>
        ) : (
          <p className="muted">
            {recordings.length
              ? 'No recordings match. Try clearing the filters.'
              : 'Recordings will appear here when the church adds them.'}
          </p>
        )}
        <h3 className="media-section-title">Articles</h3>
        <EditorialStatus />
        <div className="media-list">
          {results.map((post) => (
            <article key={post.id}>
              {post.image && <img src={post.image} alt={post.imageAlt || ''} loading="lazy" />}
              <div>
                <p className="media-meta">
                  Article · <time dateTime={post.date}>{formatEventDate(post.date)}</time>
                </p>
                <h3>{post.title}</h3>
                <p>{post.excerpt}</p>
                <Link
                  className="link"
                  to={
                    post.body || richBodies[`posts/${post.id}`] || !post.url
                      ? `/posts/${post.id}`
                      : post.url
                  }
                >
                  Read message
                </Link>
              </div>
            </article>
          ))}
        </div>
        {!filtered &&
          results.length === 0 &&
          editorialStatus !== 'loading' &&
          editorialStatus !== 'error' && (
            <p>
              {posts.length
                ? 'No articles match your search.'
                : 'Articles will appear here when the church adds them.'}
            </p>
          )}
      </section>
    </>
  );
}
