import { Link } from 'react-router-dom';
import { Mail, Sprout } from 'lucide-react';
import { useContent } from '../../common/content/ContentContext';
import { RichArticle } from '../../common/site/components/RichArticle';
import { eventTiming, formatEventDate, homepageEvent } from '../../common/content/events';
import { levelLabel, spanLabel } from '../../common/content/eventSpan';
import { ImagePreview } from '../../common/components/ImagePreview';
import { ErrorState } from '../../common/components/StateMessage';
import { newestFirst } from '../content/editorial';
import { EditorialStatus } from './EditorialStatus';
import './HomeContent.css';
import './EditorialHighlights.css';

/**
 * Everything new at Oasis in one place: the next event, the monthly message,
 * the latest from the pastor's desk and devotionals, and recent articles.
 * Anything with nothing published is left out, and if nothing at all has
 * been published the section is too, so visitors never see "nothing here".
 */
export function HomeLatest() {
  const {
    content: { events, messages, posts, pastorDesk, devotionals },
    richBodies,
    editorialStatus,
    eventsStatus,
    retryCommunity,
  } = useContent();
  const featured = homepageEvent(events);
  const pastor = newestFirst(pastorDesk)[0];
  const devotional = newestFirst(devotionals)[0];
  const editorialPending = editorialStatus === 'loading' || editorialStatus === 'error';
  const eventsFailed = eventsStatus === 'error';
  const hasAny = featured || messages.length > 0 || pastor || devotional || posts.length > 0;
  if (!hasAny && !editorialPending && !eventsFailed) return null;

  const timing = featured && eventTiming(featured.date, undefined, featured.endDate);
  return (
    <section className="section home-latest">
      <div className="updates-heading" data-reveal>
        <h2>Latest from Oasis</h2>
      </div>
      <EditorialStatus />
      {eventsFailed && (
        <ErrorState title="Could not load events" size="inline" onRetry={retryCommunity} />
      )}

      {(featured || messages.length > 0) && (
        <div className={`updates-grid${featured && messages.length ? '' : ' is-single'}`}>
          {featured && timing && (
            <article className="event-feature" data-reveal>
              <div>
                <p className={timing.today ? 'event-today-label' : 'muted'}>
                  {timing.label}
                  {levelLabel(featured.level) && (
                    <span className="event-level">{levelLabel(featured.level)}</span>
                  )}
                </p>
                <h3>{featured.title}</h3>
                {featured.replacesTitle && (
                  <p className="muted">Instead of {featured.replacesTitle}</p>
                )}
                <p>
                  <time dateTime={featured.date}>{spanLabel(featured.date, featured.endDate)}</time>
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
                  See all events
                </Link>
              </div>
            </article>
          )}
          {messages.length > 0 && (
            <div className="message-list">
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
          )}
        </div>
      )}

      {(pastor || devotional) && (
        <div className={`editorial-features${pastor && devotional ? '' : ' is-single'}`} data-stack>
          {pastor && (
            <article className="editorial-feature editorial-feature-pastor">
              <span className="editorial-illustration" aria-hidden="true">
                <Mail size={24} />
              </span>
              <p>From the pastor&rsquo;s desk</p>
              <h3>{pastor.title}</h3>
              <time dateTime={pastor.date}>{formatEventDate(pastor.date)}</time>
              <p>{pastor.excerpt}</p>
              <Link to={`/pastors-desk/${pastor.id}`}>Read the pastor&rsquo;s message</Link>
            </article>
          )}
          {devotional && (
            <article className="editorial-feature editorial-feature-devotional">
              <span className="editorial-illustration" aria-hidden="true">
                <Sprout size={24} />
              </span>
              <p>Devotional</p>
              <h3>{devotional.title}</h3>
              <time dateTime={devotional.date}>{formatEventDate(devotional.date)}</time>
              <p>{devotional.excerpt}</p>
              <Link to={`/devotionals/${devotional.id}`}>Read the devotional</Link>
            </article>
          )}
        </div>
      )}

      {posts.length > 0 && (
        <div className="post-grid" data-stack>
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
              </article>
            );
          })}
        </div>
      )}

      <p className="home-latest-more">
        {!featured && (
          <Link className="link" to="/events">
            See all events
          </Link>
        )}
        <Link className="link" to="/messages">
          See sermons and media
        </Link>
      </p>
    </section>
  );
}
