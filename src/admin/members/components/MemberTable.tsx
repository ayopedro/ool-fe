import { columns, cellLabels } from '../memberColumns';
import type { MemberTableProps, MemberTableMeta } from '../memberTableMeta';
import { useReactTable, getCoreRowModel, flexRender } from '@tanstack/react-table';
import { sortDirection, nameOrders, loginOrders } from '../memberSort';
import { useMemberActions } from '../useMemberActions';
import { MemberRowActions } from './MemberRowActions';
import { MemberDetailsModal } from './MemberDetailsModal';
import { MemberEditModal } from './MemberEditModal';
import { MemberDatesModal } from './MemberDatesModal';
import { EmptyState } from '../../../common/components/StateMessage';

const headerClass = (id: string) =>
  id === 'actions'
    ? 'row-actions-cell'
    : ['name', 'status', 'lastLogin'].includes(id)
      ? 'admin-column-control'
      : undefined;

/** The member directory. Searching, filtering and sorting happen on the server; their controls sit in the column headers. */
export function MemberTable({
  members,
  filters,
  onFilters,
  fetching,
  notice,
  onChanged,
  ...can
}: MemberTableProps) {
  const actions = useMemberActions(onChanged);
  const { viewing, editing, editingDates, busy, error } = actions;
  // The server pages, filters and sorts, so the table only lays out the rows it is given.
  // TanStack Table v8 is not compatible with React Compiler, which is not enabled here.
  const meta: MemberTableMeta = {
    filters,
    onFilters,
    actions: (member) => <MemberRowActions member={member} actions={actions} {...can} />,
  };
  // oxlint-disable-next-line react/incompatible-library
  const table = useReactTable({
    data: members,
    columns,
    meta,
    getRowId: (member) => member.id,
    getCoreRowModel: getCoreRowModel(),
    manualPagination: true,
    manualFiltering: true,
    manualSorting: true,
  });

  return (
    <>
      {error && !editing && (
        <p role="alert" className="error">
          {error}
        </p>
      )}
      {viewing && (
        <MemberDetailsModal
          member={viewing}
          busy={busy}
          onClose={() => actions.setViewing(null)}
          onEdit={can.canEdit ? () => actions.edit(viewing) : undefined}
          onEditDates={
            can.canEditDates
              ? () => {
                  void actions.editDates(viewing);
                }
              : undefined
          }
        />
      )}
      {editing && (
        <MemberEditModal
          key={editing.id}
          member={editing}
          busy={busy}
          error={error}
          onSave={(details) => {
            void actions.save(details);
          }}
          onClose={() => actions.setEditing(null)}
        />
      )}
      {editingDates && (
        <MemberDatesModal
          key={editingDates.member.id}
          member={editingDates.member}
          dates={editingDates.dates}
          busy={busy}
          onSave={(dates) => {
            void actions.saveDates(dates);
          }}
          onClose={() => actions.setEditingDates(null)}
        />
      )}
      <div className="admin-table-scroll" tabIndex={0} role="region" aria-label="Member directory">
        <table className="admin-table admin-table-detailed" aria-busy={fetching}>
          <thead>
            {table.getHeaderGroups().map((group) => (
              <tr key={group.id}>
                {group.headers.map((header) => (
                  <th
                    key={header.id}
                    scope="col"
                    className={headerClass(header.column.id)}
                    aria-sort={
                      header.column.id === 'name'
                        ? sortDirection(nameOrders, filters.sort)
                        : header.column.id === 'lastLogin'
                          ? sortDirection(loginOrders, filters.sort)
                          : undefined
                    }
                  >
                    {flexRender(header.column.columnDef.header, header.getContext())}
                  </th>
                ))}
              </tr>
            ))}
          </thead>
          <tbody>
            {table.getRowModel().rows.map((row) => (
              <tr key={row.id}>
                {row.getVisibleCells().map((cell) =>
                  cell.column.id === 'name' ? (
                    <th key={cell.id} scope="row">
                      {flexRender(cell.column.columnDef.cell, cell.getContext())}
                    </th>
                  ) : (
                    <td
                      key={cell.id}
                      className={cell.column.id === 'actions' ? 'row-actions-cell' : undefined}
                      data-label={cellLabels[cell.column.id]}
                    >
                      {flexRender(cell.column.columnDef.cell, cell.getContext())}
                    </td>
                  ),
                )}
              </tr>
            ))}
          </tbody>
        </table>
        {notice ??
          (!members.length && (
            <EmptyState size="inline">No members match these filters.</EmptyState>
          ))}
      </div>
    </>
  );
}
