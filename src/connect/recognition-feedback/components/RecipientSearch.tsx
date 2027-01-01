import { useId } from 'react';
import type {
  RecipientType,
  RecognitionRecipient,
} from '../../../common/recognition-feedback/api/recognition-feedback';
import { recipientLabels } from '../format';
import type { RecipientSearchState } from '../useRecipientSearch';
import { EmptyState } from '../../../common/components/StateMessage';

type Props = {
  search: RecipientSearchState;
  recipientType: RecipientType;
  /** Ticked in this picker. */
  isChosen: (id: string) => boolean;
  /** Already named in the recognition, so it can't be picked again. */
  isNamed: (id: string) => boolean;
  /** False once the recognition names as many as it can. */
  canChooseMore: boolean;
  invalid: boolean;
  errorId: string;
  onToggle: (recipient: RecognitionRecipient) => void;
};

/** Finding and ticking who to recognise. */
export function RecipientSearch({
  search,
  recipientType,
  isChosen,
  isNamed,
  canChooseMore,
  invalid,
  errorId,
  onToggle,
}: Props) {
  const inputId = useId();
  const { query, recipients, searching, searchedQuery, nextOffset } = search;
  return (
    <div className="recognition-recipient-search">
      <label htmlFor={inputId}>{recipientLabels[recipientType].search}</label>
      <div className="recognition-search-row">
        <input
          id={inputId}
          type="search"
          value={query}
          maxLength={100}
          onChange={(event) => {
            search.setQuery(event.target.value);
            search.clear();
          }}
          onKeyDown={(event) => {
            if (event.key === 'Enter') {
              event.preventDefault();
              if (query.trim().length >= 2) void search.search();
            }
          }}
          placeholder="Type at least two letters"
        />
        <button
          className="btn btn-small"
          type="button"
          disabled={searching || query.trim().length < 2}
          onClick={() => search.search()}
        >
          {searching ? 'Searching…' : 'Search'}
        </button>
      </div>
      {search.error && (
        <p role="alert" className="recognition-error">
          {search.error}
        </p>
      )}
      {recipients.length > 0 && (
        <fieldset
          className="recognition-recipient-selection"
          aria-invalid={invalid}
          aria-describedby={invalid ? errorId : undefined}
        >
          <legend className="sr-only">Choose who to recognise</legend>
          <ul className="recognition-recipient-results">
            {recipients.map((recipient) => {
              const named = isNamed(recipient.id);
              const chosen = named || isChosen(recipient.id);
              return (
                <li key={recipient.id}>
                  <label>
                    <input
                      type="checkbox"
                      checked={chosen}
                      disabled={named || (!chosen && !canChooseMore)}
                      onChange={() => onToggle(recipient)}
                    />
                    {recipient.name}
                    {named && <span className="recognition-named">Already named</span>}
                  </label>
                </li>
              );
            })}
          </ul>
        </fieldset>
      )}
      {recipients.length === 0 &&
        !searching &&
        searchedQuery === query.trim() &&
        searchedQuery.length >= 2 &&
        !search.error && (
          <EmptyState size="inline">
            Nothing matches “{searchedQuery}”. Try another name.
          </EmptyState>
        )}
      {nextOffset !== null && (
        <button
          className="recognition-text-button"
          type="button"
          disabled={searching}
          onClick={() => search.search(nextOffset)}
        >
          {searching ? 'Loading…' : 'Show more'}
        </button>
      )}
    </div>
  );
}
