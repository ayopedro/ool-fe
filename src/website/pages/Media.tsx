import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useContent } from '../../common/content/ContentContext';
import { EditorialStatus } from '../components/EditorialStatus';
import { formatEventDate } from '../../common/content/events';
import { filterRecordings, optionsFor } from '../content/recordings';
import { MediaFilters } from '../components/MediaFilters';
import { noFilters, type MediaFilterValues } from '../mediaFilters';
import { RecordingCard } from '../components/RecordingCard';
import './Media.css';

export function Media() {
  const {
    content: { posts, recordings },
    richBodies,
    editorialStatus,
  } = useContent();
  const [query, setQuery] = useState('');
  const [filters, setFilters] = useState<MediaFilterValues>(noFilters);
  const search = query.trim().toLocaleLowerCase();
  const results =
    filters.format || filters.category || filters.speaker || filters.series
      ? []
      : posts.filter((post) =>
          `${post.title} ${post.excerpt}`.toLocaleLowerCase().includes(search),
        );
  const videos = filterRecordings(recordings, { ...filters, query });
  const filtered = Boolean(filters.format || filters.category || filters.speaker || filters.series);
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
        <MediaFilters
          query={query}
          onQuery={setQuery}
          filters={filters}
          onFilters={setFilters}
          hasRecordings={recordings.length > 0}
          categories={optionsFor(recordings, 'category')}
          speakers={optionsFor(recordings, 'speaker')}
          series={optionsFor(recordings, 'series')}
        />
        <p className="media-count" role="status">
          {results.length + videos.length}{' '}
          {results.length + videos.length === 1 ? 'message' : 'messages'} found
        </p>
        <h3>Recordings</h3>
        {videos.length ? (
          <div className="media-list">
            {videos.map((video) => (
              <RecordingCard key={video.id} video={video} />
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
