import { useRef, useState } from 'react';
import { errorMessage } from '../../common/lib/errors';
import {
  type RecipientType,
  type RecognitionRecipient,
  searchRecognitionRecipients,
} from '../../common/recognition-feedback/api/recognition-feedback';

/**
 * Searching for who to recognise, a page at a time. Only the latest search counts:
 * typing again or changing the kind of recipient discards slower answers.
 */
export function useRecipientSearch(recipientType: RecipientType, onCleared: () => void) {
  const [query, setQuery] = useState('');
  const [recipients, setRecipients] = useState<RecognitionRecipient[]>([]);
  const [nextOffset, setNextOffset] = useState<number | null>(null);
  const [searchedQuery, setSearchedQuery] = useState('');
  const [searching, setSearching] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const version = useRef(0);

  function clear() {
    version.current += 1;
    setSearching(false);
    setRecipients([]);
    setNextOffset(null);
    setSearchedQuery('');
    setError(null);
    onCleared();
  }

  async function search(offset = 0) {
    const current = ++version.current;
    setSearchedQuery(query.trim());
    setSearching(true);
    setError(null);
    try {
      const page = await searchRecognitionRecipients(query, offset, recipientType);
      if (version.current === current) {
        setRecipients((items) => (offset ? [...items, ...page.items] : page.items));
        setNextOffset(page.nextOffset);
      }
    } catch (failure) {
      if (version.current === current)
        setError(errorMessage(failure, 'Search didn’t work. Please try again.'));
    } finally {
      if (version.current === current) setSearching(false);
    }
  }

  /** After sharing: start again with an empty search. */
  function reset() {
    setQuery('');
    setRecipients([]);
    setNextOffset(null);
    setSearchedQuery('');
  }

  return {
    query,
    setQuery,
    recipients,
    nextOffset,
    searchedQuery,
    searching,
    error,
    clear,
    search,
    reset,
  };
}

export type RecipientSearchState = ReturnType<typeof useRecipientSearch>;
