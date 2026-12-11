import { type SortOrder, DEFAULT_SORT } from '../memberSort';
import { ArrowUpDown, ArrowUp, ArrowDown } from 'lucide-react';

/** A column title that steps through its sort orders; after the last one the table goes back to the default order. */
export function SortButton({
  title,
  orders,
  sort,
  onSort,
}: {
  title: string;
  orders: SortOrder[];
  sort: string;
  onSort: (next: string) => void;
}) {
  const index = orders.findIndex((order) => order.value === sort);
  const current = orders[index];
  const next =
    index === -1
      ? orders[0].value
      : (orders[index + 1]?.value ??
        (orders.some((order) => order.value === DEFAULT_SORT) ? orders[0].value : DEFAULT_SORT));
  const Icon = !current ? ArrowUpDown : current.direction === 'ascending' ? ArrowUp : ArrowDown;
  return (
    <button
      className="admin-sort"
      type="button"
      onClick={() => onSort(next)}
      aria-label={`${title}, ${current ? `sorted ${current.label}` : 'not sorted'}. Change the order.`}
    >
      {title}
      <Icon size={14} aria-hidden="true" />
      {current && <small className="admin-sort-order">{current.label}</small>}
    </button>
  );
}
