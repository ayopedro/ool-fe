import { useEffect, useId, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { BookOpenText } from 'lucide-react';
import { Loading } from '../../../common/components/Loading';
import {
  adjacentChapters,
  bibleErrorMessage,
  bibleReaderPath,
  bibleUnavailable,
  chapterOf,
  savedVersion,
} from '../../../common/bible/api/bible';
import { useBibleBooks, useBibleVersions, usePassage } from '../queries';
import { BibleCopyright } from '../../../common/bible/components/BibleCopyright';
import { BiblePager } from '../components/BiblePager';
import { BiblePicker } from '../components/BiblePicker';
import { PassageText } from '../components/PassageText';
import '../../../common/bible/components/Bible.css';
import { ErrorState } from '../../../common/components/StateMessage';

const DEFAULT_PASSAGE = 'JHN.1';

export function BibleReader() {
  const id = useId();
  const { passageId = DEFAULT_PASSAGE } = useParams();
  const chapterId = chapterOf(passageId);
  const [chosenVersion, setVersion] = useState<string | undefined>(() => savedVersion());
  const { data: versions = null } = useBibleVersions();
  // A remembered version that is no longer licensed falls back to the church's default.
  const version =
    chosenVersion && versions && !versions.versions.some((item) => item.id === chosenVersion)
      ? undefined
      : chosenVersion;
  const booksQuery = useBibleBooks(version);
  const books = booksQuery.data ?? null;
  const booksError = booksQuery.isError ? booksQuery.error : null;

  // The portal keeps scroll position between routes; a new chapter should start at the top.
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [chapterId]);

  const passageQuery = usePassage(passageId, version);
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
        <ErrorState
          title="The Bible isn’t available right now"
          onRetry={() => {
            void booksQuery.refetch();
            void passageQuery.refetch();
          }}
        >
          {bibleErrorMessage(booksError, 'Please try again later.')}
        </ErrorState>
      ) : (
        <>
          {books && (
            <BiblePicker
              books={books}
              book={book}
              chapter={chapter}
              versions={versions}
              activeVersion={activeVersion}
              onVersion={setVersion}
            />
          )}
          {booksError !== null && !books && (
            <ErrorState
              title="The list of books couldn’t be loaded"
              size="inline"
              onRetry={() => {
                void booksQuery.refetch();
              }}
            >
              {bibleErrorMessage(booksError, '')}
            </ErrorState>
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
              <ErrorState
                title="This chapter couldn’t be loaded"
                onRetry={() => {
                  void passageQuery.refetch();
                }}
                action={
                  passageId !== DEFAULT_PASSAGE && (
                    <Link className="btn btn-small btn-ghost" to={bibleReaderPath(DEFAULT_PASSAGE)}>
                      Go to John 1
                    </Link>
                  )
                }
              >
                {bibleErrorMessage(failure, '')}
              </ErrorState>
            ) : (
              <Loading>Loading…</Loading>
            )}
          </article>

          <BiblePager previous={previous} next={next} />
        </>
      )}
    </div>
  );
}
