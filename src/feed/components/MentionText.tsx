import { parseMentions } from '../mentions';
import { Link } from 'react-router-dom';

/** Shows stored text with mentions highlighted as names. */
export function MentionText({ text }: { text: string }) {
  return (
    <>
      {parseMentions(text).map((segment, index) =>
        segment.mention ? (
          <Link
            className="mention"
            key={index}
            to={`/portal/people/${encodeURIComponent(segment.mention.id)}`}
          >
            {segment.text}
          </Link>
        ) : (
          segment.text
        ),
      )}
    </>
  );
}
