import type { ReactNode } from 'react';
import { Pagination } from '../../components/Pagination';
import { Search } from 'lucide-react';
import './MemberRoster.css';
import { EmptyState } from '../../components/StateMessage';

/** A titled block in a member-management modal, with an optional count badge. */
export function RosterSection({
  title,
  count,
  children,
}: {
  title: string;
  count?: number;
  children: ReactNode;
}) {
  return (
    <section className="roster-section">
      <h3>
        {title}
        {count !== undefined && <span>{count}</span>}
      </h3>
      {children}
    </section>
  );
}

/** People as avatar rows with their actions on the right. Works at any width (no table). */
export function RosterList({
  label,
  people,
  actions,
  empty,
}: {
  label: string;
  people: { id: string; name: string; note?: string }[];
  actions?: (person: { id: string; name: string }) => ReactNode;
  empty: string;
}) {
  if (!people.length) return <EmptyState size="inline">{empty}</EmptyState>;
  return (
    <ul className="roster-list" aria-label={label}>
      {people.map((person) => (
        <li key={person.id}>
          <span className="roster-avatar" aria-hidden="true">
            {person.name
              .split(/\s+/)
              .slice(0, 2)
              .map((part) => part.charAt(0).toUpperCase())
              .join('')}
          </span>
          <span className="roster-name">
            <strong>{person.name}</strong>
            {person.note && <small>{person.note}</small>}
          </span>
          {actions && <span className="roster-actions">{actions(person)}</span>}
        </li>
      ))}
    </ul>
  );
}

/** Search bar with the button inside the row, so it stays on one line on phones. */
export function RosterSearch({
  label,
  value,
  onChange,
  onSubmit,
  busy,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  onSubmit: () => void;
  busy?: boolean;
}) {
  return (
    <form
      className="roster-search"
      role="search"
      onSubmit={(event) => {
        event.preventDefault();
        onSubmit();
      }}
    >
      <label className="roster-search-field">
        <span className="sr-only">{label}</span>
        <Search size={16} aria-hidden="true" />
        <input
          type="search"
          value={value}
          maxLength={100}
          placeholder="Search by name"
          onChange={(event) => onChange(event.target.value)}
        />
      </label>
      <button type="submit" disabled={busy}>
        Search
      </button>
    </form>
  );
}

export function RosterPager({
  page,
  totalPages,
  onPage,
}: {
  page: number;
  totalPages: number;
  onPage: (page: number) => void;
}) {
  return (
    <Pagination page={page} totalPages={totalPages} label="Search result pages" onPage={onPage} />
  );
}

/** Round icon button used for add / remove / approve / reject. */
export function RosterButton({
  label,
  tone = 'default',
  disabled,
  onClick,
  children,
}: {
  label: string;
  tone?: 'default' | 'add' | 'danger';
  disabled?: boolean;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      className={`roster-button roster-button-${tone}`}
      aria-label={label}
      title={label}
      disabled={disabled}
      onClick={onClick}
    >
      {children}
    </button>
  );
}
