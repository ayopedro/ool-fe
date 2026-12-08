import { useEffect, useId, useRef, useState } from 'react';
import type { KeyboardEvent } from 'react';
import { Check, ChevronDown, Search, UserX, X } from 'lucide-react';
import { authenticatedRequest } from '../auth/session';
import './MemberSelect.css';

export type MemberOption = { id: string; name: string };

const PAGE = 8;

const initials = (name: string) =>
  name
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join('') || '?';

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
  const [results, setResults] = useState<{
    term: string;
    items: MemberOption[];
    error: boolean;
  } | null>(null);
  const term = query.trim();

  useEffect(() => {
    if (!open) return;
    let live = true;
    const timer = window.setTimeout(
      () => {
        const params = new URLSearchParams({
          page: '1',
          pageSize: String(PAGE),
        });
        if (term) params.set('search', term);
        authenticatedRequest<{ data: MemberOption[] }>(`members?${params}`)
          .then((page) => {
            if (live)
              setResults({
                term,
                items: page.data.map(({ id: memberId, name }) => ({
                  id: memberId,
                  name,
                })),
                error: false,
              });
          })
          .catch(() => {
            if (live) setResults({ term, items: [], error: true });
          });
      },
      term ? 200 : 0,
    );
    return () => {
      live = false;
      window.clearTimeout(timer);
    };
  }, [open, term]);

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
            <X size={15} aria-hidden="true" />
          </button>
        )}
        <ChevronDown size={16} aria-hidden="true" className="member-select-chevron" />
      </div>
      {open && (
        <ul id={listId} role="listbox" className="member-select-list" aria-label="Members">
          {options.map((option, index) => (
            <li
              key={option?.id ?? 'none'}
              id={optionId(index)}
              role="option"
              aria-selected={option ? value?.id === option.id : !value}
              className={`${index === Math.min(active, options.length - 1) ? 'is-active' : ''}${option ? '' : ' is-clear'}`}
              onPointerEnter={() => setActive(index)}
              onPointerDown={(event) => event.preventDefault()}
              onClick={() => choose(option)}
            >
              {option ? (
                <>
                  <span className="member-select-avatar" aria-hidden="true">
                    {initials(option.name)}
                  </span>
                  <span>{option.name}</span>
                </>
              ) : (
                <>
                  <span className="member-select-avatar is-none" aria-hidden="true">
                    <UserX size={14} />
                  </span>
                  <span>{clearLabel}</span>
                </>
              )}
              {(option ? value?.id === option.id : !value) && (
                <Check size={15} aria-hidden="true" className="member-select-tick" />
              )}
            </li>
          ))}
          {loading && (
            <li className="member-select-note" role="presentation">
              Searching…
            </li>
          )}
          {!loading && results?.error && (
            <li className="member-select-note" role="presentation">
              Members couldn’t be loaded. Try typing again.
            </li>
          )}
          {!loading && !results?.error && !items.length && (
            <li className="member-select-note" role="presentation">
              {term ? `No members match “${term}”.` : 'No members yet.'}
            </li>
          )}
          {!loading && items.length === PAGE && (
            <li className="member-select-note" role="presentation">
              Type to search everyone.
            </li>
          )}
        </ul>
      )}
    </div>
  );
}
