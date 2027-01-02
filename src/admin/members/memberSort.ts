export type SortOrder = { value: string; label: string; direction: 'ascending' | 'descending' };

export const nameOrders: SortOrder[] = [
  { value: 'first-name', label: 'First name A–Z', direction: 'ascending' },
  { value: 'first-name-desc', label: 'First name Z–A', direction: 'descending' },
  { value: 'last-name', label: 'Last name A–Z', direction: 'ascending' },
  { value: 'name-desc', label: 'Last name Z–A', direction: 'descending' },
];

export const loginOrders: SortOrder[] = [
  { value: 'recent-login', label: 'Most recent first', direction: 'descending' },
  { value: 'least-recent-login', label: 'Longest ago first', direction: 'ascending' },
];

export const DEFAULT_SORT = 'first-name';

export const sortDirection = (orders: SortOrder[], sort: string) =>
  orders.find((order) => order.value === sort)?.direction;
