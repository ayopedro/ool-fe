import { Link } from 'react-router-dom';
import { bibleReaderPath } from '../../../common/bible/api/bible';
import type { TextSegment } from '../../../common/devotionals/api/types';

/** Text whose Bible references open in the Bible reader. */
export function LinkedText({ segments }: { segments: TextSegment[] }) {
  return segments.map((segment, index) =>
    segment.passageId ? (
      <Link key={index} className="devotional-reference" to={bibleReaderPath(segment.passageId)}>
        {segment.text}
      </Link>
    ) : (
      segment.text
    ),
  );
}
