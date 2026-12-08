import { useState } from 'react';
import { ArrowDown, ArrowUp, ArrowUpDown } from 'lucide-react';
import {
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  getSortedRowModel,
  useReactTable,
  type ColumnDef,
  type ColumnFiltersState,
  type SortingState,
} from '@tanstack/react-table';
import type { SampleMember } from '../data/adminMembers';

const dateFormatter = new Intl.DateTimeFormat('en-GB', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
  timeZone: 'UTC',
  timeZoneName: 'short',
});
const columns: ColumnDef<SampleMember>[] = [
  {
    accessorKey: 'name',
    header: 'Member',
    cell: ({ row }) => (
      <span className="admin-person">
        <span className="admin-avatar" aria-hidden="true">
          {row.original.name
            .split(' ')
            .map((part) => part[0])
            .join('')}
        </span>
        {row.original.name}
      </span>
    ),
  },
  { accessorKey: 'email', header: 'Email' },
  {
    accessorKey: 'phone',
    header: 'Phone',
    cell: ({ row }) => row.original.phone ?? 'Not provided',
  },
  {
    accessorKey: 'group',
    header: 'Group or department',
    filterFn: 'equalsString',
  },
  {
    accessorKey: 'status',
    header: 'Status',
    filterFn: 'equalsString',
    cell: ({ row }) => (
      <span className={`admin-status admin-status-${row.original.status.toLowerCase()}`}>
        {row.original.status}
      </span>
    ),
  },
  {
    id: 'lastLogin',
    accessorFn: (member) => member.lastLogin ?? undefined,
    header: 'Last login',
    sortUndefined: 'last',
    cell: ({ row }) =>
      row.original.lastLogin
        ? dateFormatter.format(new Date(row.original.lastLogin))
        : 'Not available',
  },
];
const summaryColumns = columns.filter(
  (column) =>
    column.header === 'Member' ||
    column.header === 'Group or department' ||
    column.header === 'Status',
);

export function AdminMemberTable({
  members,
  detailed = false,
}: {
  members: SampleMember[];
  detailed?: boolean;
}) {
  const [query, setQuery] = useState('');
  const [filters, setFilters] = useState<ColumnFiltersState>([]);
  const [sorting, setSorting] = useState<SortingState>([]);
  // TanStack Table v8 is not compatible with React Compiler, which is not enabled here.
  // oxlint-disable-next-line react/incompatible-library
  const table = useReactTable({
    data: members,
    columns: detailed ? columns : summaryColumns,
    state: { globalFilter: query, columnFilters: filters, sorting },
    onGlobalFilterChange: setQuery,
    onColumnFiltersChange: setFilters,
    onSortingChange: setSorting,
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getSortedRowModel: getSortedRowModel(),
    globalFilterFn: (row, _columnId, value: string) => {
      const { name, email, phone, group, status } = row.original;
      return [name, email, phone, group, status].some((field) =>
        field?.toLocaleLowerCase().includes(value.trim().toLocaleLowerCase()),
      );
    },
  });
  const groups = [...new Set(members.map((member) => member.group))].sort();
  const rows = table.getRowModel().rows;
  const filterValue = (columnId: string) => {
    const value = table.getColumn(columnId)?.getFilterValue();
    return typeof value === 'string' ? value : '';
  };
  return (
    <>
      {detailed && (
        <div className="admin-table-tools">
          <label>
            Search members
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Name, email or phone"
            />
          </label>
          <label>
            Status
            <select
              value={filterValue('status')}
              onChange={(event) =>
                table.getColumn('status')?.setFilterValue(event.target.value || undefined)
              }
            >
              <option value="">All statuses</option>
              <option>Active</option>
              <option>New</option>
              <option>Inactive</option>
            </select>
          </label>
          <label>
            Group or department
            <select
              value={filterValue('group')}
              onChange={(event) =>
                table.getColumn('group')?.setFilterValue(event.target.value || undefined)
              }
            >
              <option value="">All groups</option>
              {groups.map((group) => (
                <option key={group}>{group}</option>
              ))}
            </select>
          </label>
          <p role="status">
            {rows.length} {rows.length === 1 ? 'member' : 'members'}
          </p>
        </div>
      )}
      <div className="admin-table-scroll" tabIndex={0} role="region" aria-label="Member table">
        <table className={`admin-table${detailed ? ' admin-table-detailed' : ''}`}>
          <thead>
            {table.getHeaderGroups().map((group) => (
              <tr key={group.id}>
                {group.headers.map((header) => {
                  const sorted = header.column.getIsSorted();
                  return (
                    <th
                      key={header.id}
                      scope="col"
                      aria-sort={
                        sorted === 'asc'
                          ? 'ascending'
                          : sorted === 'desc'
                            ? 'descending'
                            : undefined
                      }
                    >
                      {detailed ? (
                        <button
                          className="admin-sort"
                          type="button"
                          onClick={header.column.getToggleSortingHandler()}
                        >
                          {flexRender(header.column.columnDef.header, header.getContext())}
                          {sorted === 'asc' ? (
                            <ArrowUp size={14} aria-hidden="true" />
                          ) : sorted === 'desc' ? (
                            <ArrowDown size={14} aria-hidden="true" />
                          ) : (
                            <ArrowUpDown size={14} aria-hidden="true" />
                          )}
                        </button>
                      ) : (
                        flexRender(header.column.columnDef.header, header.getContext())
                      )}
                    </th>
                  );
                })}
              </tr>
            ))}
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.id}>
                {row.getVisibleCells().map((cell) =>
                  cell.column.id === 'name' ? (
                    <th key={cell.id} scope="row">
                      {flexRender(cell.column.columnDef.cell, cell.getContext())}
                    </th>
                  ) : (
                    <td key={cell.id}>
                      {flexRender(cell.column.columnDef.cell, cell.getContext())}
                    </td>
                  ),
                )}
              </tr>
            ))}
          </tbody>
        </table>
        {rows.length === 0 && (
          <p className="admin-empty">
            No members match these filters. Try a different search or selection.
          </p>
        )}
      </div>
    </>
  );
}
