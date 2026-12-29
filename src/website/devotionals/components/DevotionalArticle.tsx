import type { ReactNode } from 'react';
import { useAuth } from '../../../common/auth/useAuth';
import { NewTabIndicator } from '../../../common/components/NewTabIndicator';
import type { Devotional } from '../../../common/devotionals/api/types';
import { formatDevotionalDay, unquoted } from '../devotionalText';
import { AudienceLinks, DayLinks } from './DevotionalNav';
import { LinkedText } from './LinkedText';
import './Devotional.css';

/** One day's Open Heavens devotional. */
export function DevotionalArticle({
  devotional,
  today,
  backLink,
}: {
  devotional: Devotional;
  today: string;
  /** Given when the devotional is the whole page, not part of one. */
  backLink?: ReactNode;
}) {
  const { user } = useAuth();
  const Heading = backLink ? 'h1' : 'h2';
  const Part = backLink ? 'h2' : 'h3';
  return (
    <article
      className={`devotional${backLink ? ' section page-top devotional-page' : ''}`}
      aria-labelledby="devotional-title"
    >
      {backLink}
      <header>
        <p className="devotional-day">
          Open Heavens,{' '}
          <time dateTime={devotional.date}>{formatDevotionalDay(devotional.date)}</time>
        </p>
        <Heading id="devotional-title">{devotional.title}</Heading>
        <AudienceLinks devotional={devotional} today={today} />
      </header>
      <section>
        <Part>Memory verse</Part>
        <blockquote>
          “{unquoted(devotional.memoryVerse.text)}”
          <cite>
            <LinkedText segments={devotional.memoryVerse.reference} />
          </cite>
        </blockquote>
      </section>
      <section>
        <Part>Bible reading</Part>
        <p>
          <LinkedText segments={devotional.bibleReading} />
        </p>
        {!user && <p className="devotional-hint">Sign in to open passages in the Bible reader.</p>}
      </section>
      <section>
        <Part>Message</Part>
        {devotional.message.map((paragraph, index) => (
          <p key={index}>
            <LinkedText segments={paragraph} />
          </p>
        ))}
      </section>
      {devotional.point && (
        <section className="devotional-point">
          <Part>{devotional.point.heading}</Part>
          <p>
            <LinkedText segments={devotional.point.text} />
          </p>
        </section>
      )}
      {devotional.bibleInOneYear && (
        <section>
          <Part>Bible in one year</Part>
          <p>
            <LinkedText segments={devotional.bibleInOneYear} />
          </p>
        </section>
      )}
      {devotional.hymn && (
        <section>
          <Part>Hymn</Part>
          <p className="devotional-hymn">{devotional.hymn}</p>
        </section>
      )}
      <footer>
        <DayLinks devotional={devotional} today={today} />
        <p className="devotional-hint">
          Open Heavens is written by Pastor E. A. Adeboye.{' '}
          <a
            className="link"
            href="https://eopenheavens.com/"
            target="_blank"
            rel="noopener noreferrer"
          >
            Get the official app <NewTabIndicator />
          </a>
        </p>
      </footer>
    </article>
  );
}
