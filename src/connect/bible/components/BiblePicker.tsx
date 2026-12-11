import { useId } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  type BibleBook,
  type BibleChapter,
  type VersionList,
  bibleReaderPath,
  groupByCanon,
  saveVersion,
} from '../../../common/bible/api/bible';

export function BiblePicker({
  books,
  book,
  chapter,
  versions,
  activeVersion,
  onVersion: setVersion,
}: {
  books: BibleBook[];
  book: BibleBook | null;
  chapter: BibleChapter | null;
  versions: VersionList | null;
  activeVersion: number | undefined;
  onVersion: (version: number | undefined) => void;
}) {
  const id = useId();
  const navigate = useNavigate();
  return (
    <nav className="bible-picker" aria-label="Choose a chapter">
      <label htmlFor={`${id}-book`}>Book</label>
      <select
        id={`${id}-book`}
        value={book?.id ?? ''}
        onChange={(event) => {
          const chosen = books.find((item) => item.id === event.target.value);
          if (chosen?.chapters[0]) navigate(bibleReaderPath(chosen.chapters[0].passageId));
        }}
      >
        {!book && <option value="">Choose a book</option>}
        {groupByCanon(books).map((group) => (
          <optgroup key={group.canon} label={group.label}>
            {group.books.map((item) => (
              <option key={item.id} value={item.id}>
                {item.title}
              </option>
            ))}
          </optgroup>
        ))}
      </select>
      <label htmlFor={`${id}-chapter`}>Chapter</label>
      <select
        id={`${id}-chapter`}
        value={chapter?.passageId ?? ''}
        disabled={!book}
        onChange={(event) => navigate(bibleReaderPath(event.target.value))}
      >
        {!chapter && <option value="">–</option>}
        {book?.chapters.map((item) => (
          <option key={item.passageId} value={item.passageId}>
            {item.number}
          </option>
        ))}
      </select>
      {versions && versions.versions.length > 1 && (
        <>
          <label htmlFor={`${id}-version`}>Version</label>
          <select
            id={`${id}-version`}
            className="bible-version-select"
            value={activeVersion ?? ''}
            onChange={(event) => {
              const chosen = Number(event.target.value);
              const next = chosen === versions.defaultId ? undefined : chosen;
              saveVersion(next);
              setVersion(next);
            }}
          >
            {versions.versions.map((item) => (
              <option key={item.id} value={item.id}>
                {item.abbreviation} · {item.title}
                {item.id === versions.defaultId ? ' (church default)' : ''}
              </option>
            ))}
          </select>
        </>
      )}
    </nav>
  );
}
