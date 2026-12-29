import { useState } from 'react';

/**
 * Paging through a list the server serves by offset and that only says where
 * the next page starts. Remembers the pages before, so Previous goes back.
 */
export function useOffsetPages() {
  const [offset, setOffset] = useState(0);
  const [history, setHistory] = useState<number[]>([]);
  const page = history.length + 1;

  /** Props for Pagination, given where the next page starts (null at the end). */
  function pagination(nextOffset: number | null) {
    return {
      page,
      hasNext: nextOffset !== null,
      onPage: (next: number) => {
        if (next > page) {
          if (nextOffset === null) return;
          setHistory([...history, offset]);
          setOffset(nextOffset);
        } else {
          setOffset(history[history.length - 1] ?? 0);
          setHistory(history.slice(0, -1));
        }
      },
    };
  }

  return { offset, pagination };
}
