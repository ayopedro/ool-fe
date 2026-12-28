import { Link } from 'react-router-dom';
import { useEffect, useState } from 'react';
import {
  bibleReaderPath,
  chapterOf,
  getVerseOfTheDay,
  type VerseOfTheDay,
} from '../../common/bible/api/bible';
import { BibleCopyright } from '../../common/bible/components/BibleCopyright';
import './DailyLife.css';
import { BookOpen, Gift, HandHeart, MessageSquareQuote } from 'lucide-react';

const verses = [
  ['This is the day which the LORD hath made; we will rejoice and be glad in it.', 'Psalm 118:24'],
  [
    'Trust in the LORD with all thine heart; and lean not unto thine own understanding.',
    'Proverbs 3:5',
  ],
  ['I can do all things through Christ which strengtheneth me.', 'Philippians 4:13'],
  ['God is our refuge and strength, a very present help in trouble.', 'Psalm 46:1'],
  ['The LORD is my shepherd; I shall not want.', 'Psalm 23:1'],
  ['We love him, because he first loved us.', '1 John 4:19'],
  [
    'Rejoice evermore. Pray without ceasing. In every thing give thanks.',
    '1 Thessalonians 5:16–18',
  ],
];

/**
 * The verse of the day the church set (the same one members see in Oasis
 * Connect), with ways to reach out beside it. Until it loads, or if the
 * Bible isn't set up, a verse from a short list stands in, one per day.
 */
export function DailyLife() {
  const [day, setDay] = useState<number | null>(null);
  const [today, setToday] = useState<VerseOfTheDay | null>(null);
  useEffect(() => {
    const controller = new AbortController();
    getVerseOfTheDay(controller.signal)
      .then((value) => {
        if (!controller.signal.aborted) setToday(value);
      })
      .catch(() => {
        /* Unavailable or not set up: keep the stand-in verse. */
      });
    return () => controller.abort();
  }, []);
  useEffect(() => {
    const update = () => {
      const now = new Date();
      setDay(Math.floor(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) / 86400000));
    };
    update();
    const timer = window.setInterval(update, 60000);
    return () => window.clearInterval(timer);
  }, []);
  if (day === null) return null;
  const [verse, reference] = verses[((day % verses.length) + verses.length) % verses.length];
  return (
    <section className="daily-life">
      <div className="daily-verse">
        <span className="daily-illustration" aria-hidden="true">
          <BookOpen size={24} />
        </span>
        <h2>Take a moment in the Word.</h2>
        {today ? (
          <>
            <blockquote>
              “{today.text.trim()}”
              <cite>
                {today.reference} <BibleCopyright version={today.version} inline />
              </cite>
            </blockquote>
            <Link to={bibleReaderPath(chapterOf(today.passageId))}>Read the chapter</Link>
          </>
        ) : (
          <>
            <blockquote>
              “{verse}”<cite>{reference} · KJV</cite>
            </blockquote>
            <Link to="/resources">Read hymns and declarations</Link>
          </>
        )}
      </div>
      <div className="daily-actions">
        <h2>We&rsquo;re here for you.</h2>
        <p>Wherever you are on your journey, you don&rsquo;t have to walk it alone.</p>
        <Link to="/prayer">
          <span className="daily-action-icon" aria-hidden="true">
            <HandHeart size={20} />
          </span>
          <span>Send a prayer request</span>
        </Link>
        <Link to="/testimony">
          <span className="daily-action-icon" aria-hidden="true">
            <MessageSquareQuote size={20} />
          </span>
          <span>Share your testimony</span>
        </Link>
        <Link to="/give">
          <span className="daily-action-icon" aria-hidden="true">
            <Gift size={20} />
          </span>
          <span>Give to the church</span>
        </Link>
      </div>
    </section>
  );
}
