import { useEffect, useId, useRef, useState } from 'react';
import type { KeyboardEvent } from 'react';
import { ChevronDown, Search, X } from 'lucide-react';
import { type Control, useController } from 'react-hook-form';
import { FormError } from './FormError';
import { MemberSelectOption } from './MemberSelectOption';
import { MEMBER_PAGE, type MemberOption, initials, useMemberSearch } from './useMemberSearch';
import './MemberSelect.css';

export type { MemberOption };

/**
 * Choose one person from every member in Oasis Connect. Opens with the first few members by last
 * name; typing searches all of them. With `clearLabel`, a first option sets no one.
 */
export function MemberSelect({
  value,
  onChange,
  placeholder = 'Search members',
  clearLabel,
  disabled = false,
  invalid = false,
  describedBy,
  labelledBy,
}: {
  value: MemberOption | null;
  onChange: (member: MemberOption | null) => void;
  placeholder?: string;
  /** Text for the "no one" option, e.g. "No leader". */
  clearLabel?: string;
  disabled?: boolean;
  invalid?: boolean;
  describedBy?: string;
  labelledBy?: string;
}) {
  const id = useId();
  const listId = `${id}-list`;
  const root = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [active, setActive] = useState(0);
  const term = query.trim();
  const results = useMemberSearch(open, term);

  useEffect(() => {
    if (!open) return;
    const outside = (event: PointerEvent) => {
      if (!root.current?.contains(event.target as Node)) {
        setOpen(false);
        setQuery('');
      }
    };
    document.addEventListener('pointerdown', outside);
    return () => document.removeEventListener('pointerdown', outside);
  }, [open]);

  const loading = open && results?.term !== term;
  const items = !loading && results ? results.items : [];
  const options: (MemberOption | null)[] = [...(clearLabel ? [null] : []), ...items];

  function choose(option: MemberOption | null) {
    onChange(option);
    setOpen(false);
    setQuery('');
    input.current?.blur();
  }

  function keyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      if (!open) {
        setOpen(true);
        return;
      }
      const step = event.key === 'ArrowDown' ? 1 : -1;
      setActive((current) => (current + step + options.length) % Math.max(1, options.length));
    } else if (event.key === 'Enter' && open) {
      event.preventDefault();
      if (options.length) choose(options[Math.min(active, options.length - 1)]);
    } else if (event.key === 'Escape' && open) {
      event.preventDefault();
      setOpen(false);
      setQuery('');
    }
  }

  const optionId = (index: number) => `${id}-option-${index}`;
  return (
    <div
      className={`member-select${open ? ' is-open' : ''}${invalid ? ' is-invalid' : ''}`}
      ref={root}
    >
      <div className="member-select-control">
        {value && !open ? (
          <span className="member-select-avatar" aria-hidden="true">
            {initials(value.name)}
          </span>
        ) : (
          <Search size={16} aria-hidden="true" className="member-select-search" />
        )}
        <input
          ref={input}
          role="combobox"
          aria-expanded={open}
          aria-controls={listId}
          aria-autocomplete="list"
          aria-haspopup="listbox"
          aria-activedescendant={
            open && options.length ? optionId(Math.min(active, options.length - 1)) : undefined
          }
          aria-labelledby={labelledBy}
          aria-describedby={describedBy}
          aria-invalid={invalid || undefined}
          disabled={disabled}
          value={open ? query : (value?.name ?? '')}
          placeholder={open ? 'Type a name to search' : value ? '' : (clearLabel ?? placeholder)}
          onFocus={() => {
            setOpen(true);
            setActive(0);
          }}
          onChange={(event) => {
            setQuery(event.target.value);
            setActive(0);
            setOpen(true);
          }}
          onKeyDown={keyDown}
        />
        {value && !disabled && (
          <button
            type="button"
            className="member-select-clear"
            aria-label={`Remove ${value.name}`}
            onClick={() => choose(null)}
          >
            <X size={16} aria-hidden="true" />
          </button>
        )}
        <ChevronDown size={16} aria-hidden="true" className="member-select-chevron" />
      </div>
      {open && (
        <ul id={listId} role="listbox" className="member-select-list" aria-label="Members">
          {options.map((option, index) => (
            <MemberSelectOption
              key={option?.id ?? 'none'}
              option={option}
              id={optionId(index)}
              active={index === Math.min(active, options.length - 1)}
              selected={option ? value?.id === option.id : !value}
              clearLabel={clearLabel}
              onActive={() => setActive(index)}
              onChoose={() => choose(option)}
            />
          ))}
          {loading && (
            <li className="member-select-note" role="presentation">
              Searching…
            </li>
          )}
          {!loading && results?.error && (
            <li className="member-select-note" role="presentation">
              Members couldn&rsquo;t be loaded. Try typing again.
            </li>
          )}
          {!loading && !results?.error && !items.length && (
            <li className="member-select-note" role="presentation">
              {term ? `No members match “${term}”.` : 'No members yet.'}
            </li>
          )}
          {!loading && items.length === MEMBER_PAGE && (
            <li className="member-select-note" role="presentation">
              Type to search everyone.
            </li>
          )}
        </ul>
      )}
    </div>
  );
}

/**
 * A MemberSelect for a form whose `member` must be chosen, with the message
 * shown when it isn't. `labelledBy` names the element that labels it.
 */
export function RequiredMemberField({
  control,
  labelledBy,
  disabled,
}: {
  control: Control<{ member: MemberOption | null }>;
  labelledBy: string;
  disabled?: boolean;
}) {
  const errorId = useId();
  const { field, fieldState } = useController({
    control,
    name: 'member',
    rules: { validate: (value) => Boolean(value) || 'Choose a member.' },
  });
  return (
    <>
      <MemberSelect
        value={field.value}
        onChange={field.onChange}
        labelledBy={labelledBy}
        disabled={disabled}
        invalid={Boolean(fieldState.error)}
        describedBy={fieldState.error ? errorId : undefined}
      />
      <FormError id={errorId} message={fieldState.error?.message} />
    </>
  );
}
