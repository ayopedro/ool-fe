import { Link, Navigate, useParams } from 'react-router-dom';
import { useContent } from '../../common/content/ContentContext';
import { EditorialStatus } from '../components/EditorialStatus';
import { RichArticle } from '../../common/site/components/RichArticle';
import { NewTabIndicator } from '../../common/components/NewTabIndicator';
import { newestFirst } from '../content/editorial';
import { formatEventDate } from '../../common/content/events';
import type { Entry } from '../../common/content/schema';
import './Editorial.css';
import { EmptyState } from '../../common/components/StateMessage';

type EditorialKind = 'pastorDesk' | 'devotionals';
const labels = {
  pastorDesk: {
    title: 'From the pastor’s desk',
    description: 'Messages and encouragement from our church.',
    path: '/pastors-desk',
  },
  devotionals: {
    title: 'Devotionals',
    description: 'Make space for the Word throughout your week.',
    path: '/devotionals',
  },
};

function EntryLink({ entry, path }: { entry: Entry; path: string }) {
  return (
    <article className="editorial-entry">
      {entry.image && <img src={entry.image} alt={entry.imageAlt || ''} loading="lazy" />}
      <div>
        <time dateTime={entry.date}>{formatEventDate(entry.date)}</time>
        <h2>
          <Link to={`${path}/${entry.id}`}>{entry.title}</Link>
        </h2>
        <p>{entry.excerpt}</p>
        <Link className="link" to={`${path}/${entry.id}`}>
          Read more
        </Link>
      </div>
    </article>
  );
}

export function Editorial({ kind }: { kind: EditorialKind }) {
  const { content, editorialStatus } = useContent();
  const { title, description, path } = labels[kind];
  const entries = newestFirst(content[kind]);
  return (
    <>
      <div className="church-page-hero">
        <h1>{title}</h1>
        <p>{description}</p>
      </div>
      <section className="section editorial-list">
        {kind === 'devotionals' && (
          <div className="devotional-sources">
            <aside className="devotional-source">
              <div>
                <h2>RCCG Open Heavens</h2>
                <p>Find the Open Heavens devotional app, linked from the RCCG website.</p>
              </div>
              <a
                className="btn"
                href="https://eopenheavens.com/"
                target="_blank"
                rel="noopener noreferrer"
              >
                Explore the app <NewTabIndicator />
              </a>
            </aside>
            <aside className="devotional-source">
              <div>
                <h2>UCB Word For Today</h2>
                <p>Read today&apos;s devotional from United Christian Broadcasters.</p>
              </div>
              <a
                className="btn"
                href="https://www.ucb.co.uk/word-for-today"
                target="_blank"
                rel="noopener noreferrer"
              >
                Read the devotional <NewTabIndicator />
              </a>
            </aside>
          </div>
        )}
        <h2>{kind === 'pastorDesk' ? 'Latest messages' : 'From our church'}</h2>
        <EditorialStatus />
        {entries.length
          ? entries.map((entry) => <EntryLink entry={entry} path={path} key={entry.id} />)
          : editorialStatus !== 'loading' &&
            editorialStatus !== 'error' && (
              <EmptyState size="inline">
                No {kind === 'pastorDesk' ? 'messages' : 'devotionals'} yet. Please check back soon.
              </EmptyState>
            )}
      </section>
    </>
  );
}

export function EditorialDetail({ kind }: { kind: EditorialKind }) {
  const { id } = useParams();
  const { content, richBodies, editorialStatus } = useContent();
  const { title, path } = labels[kind];
  const entry = content[kind].find((item) => item.id === id);
  if (editorialStatus === 'loading' || editorialStatus === 'error')
    return (
      <div className="section page-top">
        <Link to={path} className="link">
          Back to {title}
        </Link>
        <EditorialStatus />
      </div>
    );
  if (!entry) return <Navigate to={path} replace />;
  const body = richBodies[`${kind}/${entry.id}`];
  return (
    <article className="section page-top editorial-detail">
      <Link to={path} className="link">
        Back to {title}
      </Link>
      <h1>{entry.title}</h1>
      <time className="muted" dateTime={entry.date}>
        {formatEventDate(entry.date)}
      </time>
      {entry.image && <img src={entry.image} alt={entry.imageAlt || ''} />}
      {/* A summary made from the opening would just repeat the first paragraph. */}
      {entry.excerpt && !entry.autoExcerpt && <p className="editorial-summary">{entry.excerpt}</p>}
      {entry.body && <div className="editorial-body">{entry.body}</div>}
      {body && <RichArticle value={body} />}
      {entry.url && (
        <p>
          <a className="link" href={entry.url} target="_blank" rel="noopener noreferrer">
            Read the original article <NewTabIndicator />
          </a>
        </p>
      )}
    </article>
  );
}
