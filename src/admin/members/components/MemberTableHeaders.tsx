import { type Context, metaOf } from '../memberTableMeta';
import { SortButton } from './SortButton';
import { nameOrders, loginOrders } from '../memberSort';
import { statusLabels } from '../memberStatus';

export function MemberHeader({ table }: Context) {
  const { filters, onFilters } = metaOf(table);
  return (
    <>
      <SortButton
        title="Member"
        orders={nameOrders}
        sort={filters.sort}
        onSort={(sort) => onFilters({ sort })}
      />
      <input
        className="admin-column-filter"
        type="search"
        value={filters.query}
        onChange={(event) => onFilters({ query: event.target.value })}
        maxLength={100}
        placeholder="Name or email"
        aria-label="Search members by name or email"
      />
    </>
  );
}

export function StatusHeader({ table }: Context) {
  const { filters, onFilters } = metaOf(table);
  return (
    <label className="admin-column-label">
      Status
      <select
        className="admin-column-filter"
        value={filters.status}
        onChange={(event) => onFilters({ status: event.target.value })}
      >
        <option value="">All</option>
        {Object.entries(statusLabels).map(([value, label]) => (
          <option key={value} value={value}>
            {label}
          </option>
        ))}
      </select>
    </label>
  );
}

export function LoginHeader({ table }: Context) {
  const { filters, onFilters } = metaOf(table);
  return (
    <SortButton
      title="Last login"
      orders={loginOrders}
      sort={filters.sort}
      onSort={(sort) => onFilters({ sort })}
    />
  );
}
