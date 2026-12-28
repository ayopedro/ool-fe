import { Link } from 'react-router-dom';
import { Loading } from '../../common/components/Loading';
import { worshipPhoto } from '../../common/data/homeContent';
import { useContent } from '../../common/content/ContentContext';
import { EditorialStatus } from './EditorialStatus';
import { RichArticle } from '../../common/site/components/RichArticle';
import { eventTiming, homepageEvent } from '../../common/content/events';
import { levelLabel, spanLabel } from '../../common/content/eventSpan';
import './HomeContent.css';
import { ImagePreview } from '../../common/components/ImagePreview';
import { EmptyState, ErrorState } from '../../common/components/StateMessage';

export function HomeContent() {
  const {
    content: { events, messages, posts },
    richBodies,
    editorialStatus,
    eventsStatus,
    retryCommunity,
  } = useContent();
  const featured = homepageEvent(events);
  return (
    <>
      <section className="section church-story">
        <img
          src={worshipPhoto}
          alt="The Oasis of Life congregation worshipping together"
          loading="lazy"
        />
        <div data-reveal>
          <h2>There is a place for you here.</h2>
          <p>
            Oasis of Life Southampton is a parish of The Redeemed Christian Church of God Worldwide.
            We are a well-established and vibrant church situated in Southampton since June 2006.
          </p>
          <p>
            We really love the Lord and we love each other so much. Come and celebrate Jesus Christ
            with us.
          </p>
          <Link className="link" to="/about">
            Get to know us
          </Link>
        </div>
      </section>

      <section className="section updates">
        <div className="updates-heading" data-reveal>
          <h2>Life at Oasis</h2>
          <p className="muted">Gather, worship and grow together.</p>
        </div>
        <div className="updates-grid">
          <div className="event-list">
            {!featured && (
              <article className="event-feature">
                <div>
                  <h3>Upcoming events</h3>
                  {eventsStatus === 'loading' ? (
                    <Loading>Loading events…</Loading>
                  ) : eventsStatus === 'error' ? (
                    <ErrorState
                      title="Could not load events"
                      size="inline"
                      onRetry={retryCommunity}
                    />
                  ) : eventsStatus === 'unavailable' ? (
                    <p>Events are not currently available. Contact the church for details.</p>
                  ) : (
                    <EmptyState size="inline">
                      There are no upcoming events listed yet. Please check back soon.
                    </EmptyState>
                  )}
                  <Link className="link" to="/events">
                    Explore events
                  </Link>
                </div>
              </article>
            )}
            {featured && (
              <article className="event-feature" data-reveal>
                <div>
                  <p
                    className={
                      eventTiming(featured.date, undefined, featured.endDate).today
                        ? 'event-today-label'
                        : 'muted'
                    }
                  >
                    {eventTiming(featured.date, undefined, featured.endDate).label}
                    {levelLabel(featured.level) && (
                      <span className="event-level">{levelLabel(featured.level)}</span>
                    )}
                  </p>
                  <h3>{featured.title}</h3>
                  {featured.replacesTitle && (
                    <p className="muted">Instead of {featured.replacesTitle}</p>
                  )}
                  <p>
                    <time dateTime={featured.date}>
                      {spanLabel(featured.date, featured.endDate)}
                    </time>
                  </p>
                  <p>{featured.times}</p>
                  {featured.description && <p className="muted">{featured.description}</p>}
                  {featured.replacesEventId && (
                    <p>
                      <Link className="link" to={`/events/${encodeURIComponent(featured.id)}`}>
                        Event details
                      </Link>
                    </p>
                  )}
                  <Link className="link" to="/events">
                    All upcoming events
                  </Link>
                </div>
              </article>
            )}
          </div>
          <div className="message-list">
            {messages.length === 0 &&
              (editorialStatus === 'loading' || editorialStatus === 'error' ? (
                <EditorialStatus />
              ) : (
                <EmptyState size="inline">No monthly message at the moment.</EmptyState>
              ))}
            {messages.map((message) => (
              <article className="message-feature" data-reveal key={message.id}>
                <h3>{message.title}</h3>
                {message.description && <p className="muted">{message.description}</p>}
                {richBodies[`messages/${message.id}`] && (
                  <RichArticle value={richBodies[`messages/${message.id}`]} />
                )}
                {message.image && (
                  <a href={message.image}>
                    <img
                      src={message.image}
                      alt={message.imageAlt || `${message.title} poster`}
                      loading="lazy"
                    />
                  </a>
                )}
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="section">
        <h2 data-reveal>From our church</h2>
        <EditorialStatus />
        <div className="post-grid" data-stagger>
          {posts.map((post) => {
            const target =
              post.body || richBodies[`posts/${post.id}`] || !post.url
                ? `/posts/${post.id}`
                : post.url;
            return (
              <article className="post" key={post.id}>
                {post.image && <ImagePreview src={post.image} alt={post.imageAlt || ''} />}
                <time className="muted small" dateTime={post.date}>
                  {post.date}
                </time>
                <h3>
                  <Link to={target}>{post.title}</Link>
                </h3>
                <p>{post.excerpt}…</p>
                <Link className="link" to={target}>
                  Read {post.title}
                </Link>
              </article>
            );
          })}
        </div>
        {posts.length === 0 && editorialStatus !== 'loading' && editorialStatus !== 'error' && (
          <EmptyState size="inline">No articles at the moment.</EmptyState>
        )}
        <p className="center">
          <Link className="link" to="/messages">
            Explore messages and media
          </Link>
        </p>
      </section>
    </>
  );
}
