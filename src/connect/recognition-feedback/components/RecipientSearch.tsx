import type { RecipientType } from '../../../common/recognition-feedback/api/recognition-feedback';
import { recipientLabels } from '../format';
import type { RecipientSearchState } from '../useRecipientSearch';
import { EmptyState } from '../../../common/components/StateMessage';

type Props = {
  search: RecipientSearchState;
  recipientType: RecipientType;
  recipientId: string;
  invalid: boolean;
  onChoose: (id: string) => void;
};

/** Finding and choosing who to recognise. */
export function RecipientSearch({ search, recipientType, recipientId, invalid, onChoose }: Props) {
  const { query, recipients, searching, searchedQuery, nextOffset } = search;
  const chosen = recipients.find((item) => item.id === recipientId);
  return (
    <div className="recognition-recipient-search">
      <label htmlFor="recognition-recipient-search">{recipientLabels[recipientType].search}</label>
      <div className="recognition-search-row">
        <input
          id="recognition-recipient-search"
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
          aria-describedby={invalid ? 'recognition-recipient-error' : undefined}
        >
          <legend className="sr-only">Choose who to recognise</legend>
          <ul className="recognition-recipient-results">
            {recipients.map((recipient) => (
              <li key={recipient.id}>
                <label>
                  <input
                    type="radio"
                    name="recognition-recipient"
                    value={recipient.id}
                    checked={recipient.id === recipientId}
                    onChange={() => onChoose(recipient.id)}
                  />
                  {recipient.name}
                </label>
              </li>
            ))}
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
      {chosen && (
        <p className="recognition-chosen">
          Recognising <strong>{chosen.name}</strong>
        </p>
      )}
    </div>
  );
}
