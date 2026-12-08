import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { BookOpenText } from 'lucide-react';
import { bibleReaderPath, chapterOf, getVerseOfTheDay } from '../api/bible';
import type { VerseOfTheDay as Verse } from '../api/bible';
import { BibleCopyright } from './BibleCopyright';
import './Bible.css';

/** Hidden while loading and whenever the Bible is unavailable, so it never breaks the page around it. */
export function VerseOfTheDay({ variant = 'feed' }: { variant?: 'feed' | 'home' }) {
  const [verse, setVerse] = useState<Verse | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    getVerseOfTheDay(controller.signal)
      .then((value) => {
        if (!controller.signal.aborted) setVerse(value);
      })
      .catch(() => {
        /* Unavailable or not set up: leave the card out. */
      });
    return () => controller.abort();
  }, []);

  if (!verse) return null;
  return (
    <section
      className={`verse-card verse-card-${variant}`}
      aria-labelledby={`verse-${variant}-title`}
    >
      <div className="verse-card-heading">
        <h2 id={`verse-${variant}-title`}>
          <BookOpenText size={18} aria-hidden="true" />
          Verse of the day
        </h2>
      </div>
      <blockquote className="verse-card-quote">
        <p className="bible-text">{verse.text}</p>
        <footer>
          <cite>{verse.reference}</cite> <BibleCopyright version={verse.version} inline />
        </footer>
      </blockquote>
      <Link className="verse-card-link" to={bibleReaderPath(chapterOf(verse.passageId))}>
        Read the chapter
      </Link>
    </section>
  );
}
