import { ChevronLeft, ChevronRight } from 'lucide-react';
import { PAGE_SIZE, pageItems } from './pageSize';
import './Pagination.css';

/**
 * Page controls for a list. With `totalPages` it shows numbered pages; without (lists that only
 * know whether there's more), previous and next either side of the page number.
 */
export function Pagination({
  page,
  totalPages,
  hasNext,
  total,
  pageSize = PAGE_SIZE,
  disabled,
  onPage,
  label = 'Pages',
}: {
  page: number;
  totalPages?: number;
  hasNext?: boolean;
  /** How many items in all, for "26–50 of 112". */
  total?: number;
  pageSize?: number;
  disabled?: boolean;
  onPage: (page: number) => void;
  label?: string;
}) {
  const last = totalPages ?? (hasNext ? page + 1 : page);
  if (last <= 1 && page <= 1) return null;
  const canNext = totalPages ? page < totalPages : Boolean(hasNext);
  const go = (next: number) => {
    if (!disabled && next !== page) onPage(next);
  };
  return (
    <nav className="pagination" aria-label={label}>
      {total !== undefined && total > 0 && (
        <p className="pagination-summary">
          {(page - 1) * pageSize + 1}–{Math.min(page * pageSize, total)} of {total}
        </p>
      )}
      <div className="pagination-controls">
        <button
          type="button"
          className="pagination-step"
          disabled={disabled || page <= 1}
          onClick={() => go(page - 1)}
          aria-label="Previous page"
        >
          <ChevronLeft size={16} aria-hidden="true" />
          <span>Previous</span>
        </button>
        {totalPages ? (
          <ol className="pagination-pages">
            {pageItems(page, totalPages).map((item, index) =>
              item === 'gap' ? (
                <li key={`gap-${index}`} className="pagination-gap" aria-hidden="true">
                  …
                </li>
              ) : (
                <li key={item}>
                  <button
                    type="button"
                    className="pagination-page"
                    aria-current={item === page ? 'page' : undefined}
                    aria-label={`Page ${item}`}
                    disabled={disabled}
                    onClick={() => go(item)}
                  >
                    {item}
                  </button>
                </li>
              ),
            )}
          </ol>
        ) : (
          <span className="pagination-current" aria-current="page">
            Page {page}
          </span>
        )}
        {totalPages ? (
          <span className="pagination-compact" aria-hidden="true">
            {page} / {totalPages}
          </span>
        ) : null}
        <button
          type="button"
          className="pagination-step"
          disabled={disabled || !canNext}
          onClick={() => go(page + 1)}
          aria-label="Next page"
        >
          <span>Next</span>
          <ChevronRight size={16} aria-hidden="true" />
        </button>
      </div>
    </nav>
  );
}
