import { createColumnHelper } from '@tanstack/react-table';
import type { AdminMember } from '../../common/members/types';
import { MemberHeader, StatusHeader, LoginHeader } from './components/MemberTableHeaders';
import { StatusBadge } from './components/StatusBadge';
import { formatDateTime } from '../../common/lib/dates';
import { metaOf } from './memberTableMeta';

export const cellLabels: Record<string, string> = {
  email: 'Email',
  phone: 'Phone',
  status: 'Status',
  lastLogin: 'Last login',
};

export const column = createColumnHelper<AdminMember>();

export const columns = [
  column.accessor('name', { header: MemberHeader }),
  column.accessor('email', { header: 'Email' }),
  column.accessor('phone', { header: 'Phone', cell: (info) => info.getValue() ?? 'Not provided' }),
  column.accessor('status', {
    header: StatusHeader,
    cell: (info) => <StatusBadge status={info.getValue()} />,
  }),
  column.accessor('lastLogin', {
    header: LoginHeader,
    cell: (info) => {
      const value = info.getValue();
      return value ? formatDateTime(value) : 'Not available';
    },
  }),
  column.display({
    id: 'actions',
    header: () => <span className="sr-only">Actions</span>,
    cell: ({ row, table }) => metaOf(table).actions(row.original),
  }),
];
