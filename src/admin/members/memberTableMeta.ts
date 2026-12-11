import type { AdminMember, MemberFilters } from '../../common/members/types';
import type { ReactNode } from 'react';
import type { Table } from '@tanstack/react-table';

/** Everyone with access can view a member; editing and suspending need their own permissions. */
export type MemberTableProps = {
  members: AdminMember[];
  filters: MemberFilters;
  onFilters: (next: Partial<MemberFilters>) => void;
  fetching: boolean;
  /** Shown under the headers instead of "no matches" while loading or after an error. */
  notice: ReactNode;
  canEdit: boolean;
  canEditDates: boolean;
  canSuspend: boolean;
  canDelete: boolean;
  onChanged: () => void;
};

// Columns live outside the component so their headers and cells keep the same
// identity between renders: the search box keeps focus while someone types.
// What changes (the filters and row actions) reaches them through the table's meta.
export type MemberTableMeta = {
  filters: MemberFilters;
  onFilters: (next: Partial<MemberFilters>) => void;
  actions: (member: AdminMember) => ReactNode;
};

export type Context = { table: Table<AdminMember> };

export const metaOf = (table: Table<AdminMember>) => table.options.meta as MemberTableMeta;
