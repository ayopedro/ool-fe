import { Link } from 'react-router-dom';
import { useContent } from '../../common/content/ContentContext';
import { EditorialStatus } from './EditorialStatus';
import { newestFirst } from '../content/editorial';
import { formatEventDate } from '../../common/content/events';
import './EditorialHighlights.css';
import { Mail, Sprout } from 'lucide-react';

export function EditorialHighlights() {
  const {
    content: { pastorDesk, devotionals },
    editorialStatus,
  } = useContent();
  const pastor = newestFirst(pastorDesk)[0];
  const devotional = newestFirst(devotionals)[0];
  return (
    <section className="section editorial-highlights">
      <div className="editorial-heading">
        <h2>Encouragement for the journey.</h2>
        <p>Words to carry with you throughout the week.</p>
      </div>
      <EditorialStatus />
      <div className="editorial-features">
        <article className="editorial-feature editorial-feature-pastor">
          <span className="editorial-illustration" aria-hidden="true">
            <Mail size={26} />
          </span>
          <p>From the pastor&rsquo;s desk</p>
          <h3>{pastor?.title || 'A word from the pastor'}</h3>
          {pastor && (
            <>
              <time dateTime={pastor.date}>{formatEventDate(pastor.date)}</time>
              <p>{pastor.excerpt}</p>
            </>
          )}
          {!pastor && editorialStatus !== 'error' && editorialStatus !== 'loading' && (
            <p>Messages from our pastor will appear here.</p>
          )}
          <Link to={pastor ? `/pastors-desk/${pastor.id}` : '/pastors-desk'}>
            Read the pastor&rsquo;s desk
          </Link>
        </article>
        <article className="editorial-feature editorial-feature-devotional">
          <span className="editorial-illustration" aria-hidden="true">
            <Sprout size={26} />
          </span>
          <p>Devotionals</p>
          <h3>{devotional?.title || 'Make time for the Word'}</h3>
          {devotional && (
            <>
              <time dateTime={devotional.date}>{formatEventDate(devotional.date)}</time>
              <p>{devotional.excerpt}</p>
            </>
          )}
          {!devotional && editorialStatus !== 'error' && editorialStatus !== 'loading' && (
            <p>Devotionals from our church will appear here.</p>
          )}
          <Link to="/devotionals">Explore devotionals</Link>
        </article>
      </div>
    </section>
  );
}
