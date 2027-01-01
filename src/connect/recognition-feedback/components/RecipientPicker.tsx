import { useId, useState } from 'react';
import { X } from 'lucide-react';
import {
  MAX_RECOGNISED,
  RECIPIENT_TYPES,
  type NamedRecipient,
  type RecipientType,
} from '../../../common/recognition-feedback/api/recognition-feedback';
import { useRecipientSearch } from '../useRecipientSearch';
import { recipientLabels } from '../format';
import { RecipientSearch } from './RecipientSearch';

type Props = {
  chosen: NamedRecipient[];
  onChange: (chosen: NamedRecipient[]) => void;
  /** Already named in the recognition being added to. */
  named?: NamedRecipient[];
  invalid: boolean;
  errorId: string;
  legend?: string;
};

const same = (a: { type: RecipientType; id: string }, b: { type: RecipientType; id: string }) =>
  a.type === b.type && a.id === b.id;

/**
 * Picking who to recognise: people, groups, departments and house fellowships, as many as a
 * recognition can name. The tabs choose what to search; everyone ticked stays chosen across them.
 */
export function RecipientPicker({
  chosen,
  onChange,
  named = [],
  invalid,
  errorId,
  legend = 'Who are you recognising?',
}: Props) {
  const tabsName = useId();
  const [type, setType] = useState<RecipientType>('MEMBER');
  const search = useRecipientSearch(type, () => undefined);
  const room = MAX_RECOGNISED - named.length - chosen.length;

  function toggle(recipient: { id: string; name: string }) {
    const item = { type, id: recipient.id, name: recipient.name };
    if (chosen.some((entry) => same(entry, item)))
      onChange(chosen.filter((entry) => !same(entry, item)));
    else if (room > 0) onChange([...chosen, item]);
  }

  return (
    <div className="recognition-picker">
      <fieldset className="recognition-type-picker">
        <legend>{legend}</legend>
        {RECIPIENT_TYPES.map((option) => (
          <label key={option} className={type === option ? 'is-selected' : undefined}>
            <input
              type="radio"
              name={tabsName}
              value={option}
              checked={type === option}
              onChange={() => {
                setType(option);
                search.setQuery('');
                search.clear();
              }}
            />
            {recipientLabels[option].tab}
          </label>
        ))}
      </fieldset>
      <RecipientSearch
        search={search}
        recipientType={type}
        isChosen={(id) => chosen.some((entry) => same(entry, { type, id }))}
        isNamed={(id) => named.some((entry) => same(entry, { type, id }))}
        canChooseMore={room > 0}
        invalid={invalid}
        errorId={errorId}
        onToggle={toggle}
      />
      {chosen.length > 0 && (
        <div className="recognition-chosen">
          <p>Recognising</p>
          <ul className="recognition-chosen-list">
            {chosen.map((entry) => (
              <li key={`${entry.type}:${entry.id}`}>
                {entry.name}
                <button
                  type="button"
                  aria-label={`Remove ${entry.name}`}
                  onClick={() => onChange(chosen.filter((item) => !same(item, entry)))}
                >
                  <X size={16} aria-hidden="true" />
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
      {room <= 0 && (
        <p className="recognition-hint">A recognition can name up to {MAX_RECOGNISED}.</p>
      )}
    </div>
  );
}
