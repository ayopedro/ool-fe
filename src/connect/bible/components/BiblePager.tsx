import { Link } from 'react-router-dom';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import {
  type BibleBook,
  type BibleChapter,
  bibleReaderPath,
} from '../../../common/bible/api/bible';

type Chapter = BibleChapter & { book: BibleBook };

export function BiblePager({ previous, next }: { previous: Chapter | null; next: Chapter | null }) {
  if (!previous && !next) return null;
  return (
    <nav className="bible-pager" aria-label="Chapters">
      {previous ? (
        <Link to={bibleReaderPath(previous.passageId)} rel="prev">
          <ChevronLeft size={18} aria-hidden="true" />
          <span>
            <small>Previous</small>
            {previous.book.title} {previous.number}
          </span>
        </Link>
      ) : (
        <span />
      )}
      {next && (
        <Link className="bible-pager-next" to={bibleReaderPath(next.passageId)} rel="next">
          <span>
            <small>Next</small>
            {next.book.title} {next.number}
          </span>
          <ChevronRight size={18} aria-hidden="true" />
        </Link>
      )}
    </nav>
  );
}
