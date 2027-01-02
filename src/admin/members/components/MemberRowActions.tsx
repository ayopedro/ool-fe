import { Ban, CalendarDays, Eye, KeyRound, Pencil, RotateCcw, Trash2 } from 'lucide-react';
import { RowActions } from '../../components/RowActions';
import type { MemberTableProps } from '../memberTableMeta';
import type { AdminMember } from '../../../common/members/types';
import type { MemberActions } from '../useMemberActions';

type Props = Pick<MemberTableProps, 'canEdit' | 'canEditDates' | 'canSuspend' | 'canDelete'> & {
  member: AdminMember;
  actions: MemberActions;
};

/** The menu at the end of a member's row. */
export function MemberRowActions({ member, actions, ...can }: Props) {
  const suspended = member.status === 'SUSPENDED';
  return (
    <RowActions
      label={member.name}
      disabled={actions.busy}
      actions={[
        { label: 'View', icon: Eye, onSelect: () => actions.setViewing(member) },
        { label: 'Edit', icon: Pencil, hidden: !can.canEdit, onSelect: () => actions.edit(member) },
        {
          label: 'Correct profile dates',
          icon: CalendarDays,
          hidden: !can.canEditDates,
          onSelect: () => {
            void actions.editDates(member);
          },
        },
        {
          label: 'Send password reset',
          icon: KeyRound,
          hidden: !can.canEdit || suspended,
          onSelect: () => {
            void actions.sendPasswordReset(member);
          },
        },
        {
          label: suspended ? 'Restore account' : 'Suspend account',
          icon: suspended ? RotateCcw : Ban,
          hidden: !can.canSuspend,
          onSelect: () => {
            void actions.suspend(member);
          },
        },
        {
          label: 'Delete',
          icon: Trash2,
          danger: true,
          hidden: !can.canDelete,
          onSelect: () => {
            void actions.remove(member);
          },
        },
      ]}
    />
  );
}
