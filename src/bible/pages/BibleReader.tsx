import { useEffect, useId, useState } from 'react';
import { Loading } from '../../components/Loading';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { BookOpenText, ChevronLeft, ChevronRight } from 'lucide-react';
import {
  adjacentChapters,
  bibleErrorMessage,
  bibleReaderPath,
  bibleUnavailable,
  chapterOf,
  getBooks,
  getPassage,
  getVersions,
  groupByCanon,
  savedVersion,
  saveVersion,
} from '../api/bible';
import { PassageText } from '../components/PassageText';
import { BibleCopyright } from '../components/BibleCopyright';
import { useQuery } from '@tanstack/react-query';
import '../components/Bible.css';

const DEFAULT_PASSAGE = 'JHN.1';

export function BibleReader() {
  const id = useId();
  const navigate = useNavigate();
  const { passageId = DEFAULT_PASSAGE } = useParams();
  const chapterId = chapterOf(passageId);
  const [chosenVersion, setVersion] = useState<number | undefined>(() => savedVersion());
  const { data: versions = null } = useQuery({
    queryKey: ['bible', 'versions'],
    queryFn: () =>
      getVersions().then((value) => {
        const saved = savedVersion();
        if (saved && !value.versions.some((item) => item.id === saved)) saveVersion(undefined);
        return value;
      }),
  });
  // A remembered version that is no longer licensed falls back to the church's default.
  const version =
    chosenVersion && versions && !versions.versions.some((item) => item.id === chosenVersion)
      ? undefined
      : chosenVersion;
  const booksQuery = useQuery({
    queryKey: ['bible', 'books', version],
    queryFn: () => getBooks(version),
  });
  const books = booksQuery.data ?? null;
  const booksError = booksQuery.isError ? booksQuery.error : null;

  // The portal keeps scroll position between routes; a new chapter should start at the top.
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [chapterId]);

  const passageQuery = useQuery({
    queryKey: ['bible', 'passage', passageId, version],
    queryFn: () => getPassage(passageId, version),
  });
  const current = passageQuery.data ?? null;
  const failure = passageQuery.isError ? passageQuery.error : null;
  const activeVersion = version ?? versions?.defaultId;
  const {
    current: chapter,
    previous,
    next,
  } = books ? adjacentChapters(books, chapterId) : { current: null, previous: null, next: null };
  const book = chapter?.book ?? null;
  // Both requests failing with 503/502 means the Bible isn't set up or reachable; show one notice instead of two errors.
  const unavailable = bibleUnavailable(booksError) && bibleUnavailable(failure);

  return (
    <div className="bible-reader">
      <header className="bible-reader-heading">
        <p className="bible-overline">
          <BookOpenText size={16} aria-hidden="true" />
          Bible
        </p>
        <h1>
          {current?.reference ?? (book ? `${book.title} ${chapter?.number}` : 'Read the Bible')}
        </h1>
      </header>

      {unavailable ? (
        <div className="bible-state" role="status">
          <h2>The Bible isn’t available right now</h2>
          <p>{bibleErrorMessage(booksError, 'Please try again later.')}</p>
          <button
            className="btn btn-small"
            type="button"
            onClick={() => {
              void booksQuery.refetch();
              void passageQuery.refetch();
            }}
          >
            Try again
          </button>
        </div>
      ) : (
        <>
          {books && (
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
          )}
          {booksError !== null && !books && (
            <p className="bible-notice" role="alert">
              {bibleErrorMessage(booksError, 'The list of books couldn’t be loaded.')}{' '}
              <button
                className="bible-link-button"
                type="button"
                onClick={() => {
                  void booksQuery.refetch();
                }}
              >
                Try again
              </button>
            </p>
          )}

          <article
            className="bible-passage"
            aria-busy={!current && !failure}
            aria-labelledby={current ? `${id}-reference` : undefined}
          >
            {current ? (
              <>
                <h2 id={`${id}-reference`} className="sr-only">
                  {current.reference}
                </h2>
                <PassageText blocks={current.blocks} reference={current.reference} />
                <BibleCopyright version={current.version} />
              </>
            ) : failure ? (
              <div className="bible-state" role="alert">
                <p>{bibleErrorMessage(failure, 'This chapter couldn’t be loaded.')}</p>
                <div className="bible-state-actions">
                  <button
                    className="btn btn-small"
                    type="button"
                    onClick={() => {
                      void passageQuery.refetch();
                    }}
                  >
                    Try again
                  </button>
                  {passageId !== DEFAULT_PASSAGE && (
                    <Link className="link" to={bibleReaderPath(DEFAULT_PASSAGE)}>
                      Go to John 1
                    </Link>
                  )}
                </div>
              </div>
            ) : (
              <Loading>Loading…</Loading>
            )}
          </article>

          {(previous || next) && (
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
          )}
        </>
      )}
    </div>
  );
}
