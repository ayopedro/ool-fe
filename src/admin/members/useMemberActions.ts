import { useState } from 'react';
import { toast } from 'sonner';
import { useAuth } from '../../common/auth/useAuth';
import { firstNameField, lastNameField, optionalPhoneField } from '../../common/auth/formSchemas';
import { useConfirmation } from '../../common/components/useConfirmation';
import { errorMessage } from '../../common/lib/errors';
import type { AdminMember, Member } from '../../common/members/types';

export type MemberDetails = {
  firstName: string;
  lastName: string;
  phone: string;
  gender: Member['gender'];
};

export type MemberDates = { dateOfBirth: string; weddingDate: string };

/** Viewing, editing, suspending and deleting members from the directory. */
export function useMemberActions(onChanged: () => void) {
  const { request } = useAuth();
  const confirm = useConfirmation();
  const [viewing, setViewing] = useState<AdminMember | null>(null);
  const [editing, setEditing] = useState<AdminMember | null>(null);
  // The member whose dates are being corrected, with the dates as saved.
  const [editingDates, setEditingDates] = useState<{
    member: AdminMember;
    dates: MemberDates;
  } | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const path = (member: AdminMember, rest = '') =>
    `members/admin/${encodeURIComponent(member.id)}${rest}`;

  /** Runs one request, keeping other actions off until it finishes. */
  async function run(work: () => Promise<void>, fallback: string) {
    setBusy(true);
    try {
      await work();
    } catch (failure) {
      toast.error(errorMessage(failure, fallback));
    } finally {
      setBusy(false);
    }
  }

  function edit(member: AdminMember) {
    setViewing(null);
    setEditing(member);
    setError(null);
  }

  async function editDates(member: AdminMember) {
    if (busy) return;
    setError(null);
    await run(async () => {
      const dates = await request<{ dateOfBirth: string | null; weddingDate: string | null }>(
        path(member, '/dates'),
        'GET',
      );
      setViewing(null);
      setEditingDates({
        member,
        dates: { dateOfBirth: dates.dateOfBirth ?? '', weddingDate: dates.weddingDate ?? '' },
      });
    }, 'Could not load member dates.');
  }

  async function save(details: MemberDetails) {
    if (!editing || busy) return;
    const invalid = [
      firstNameField.safeParse(details.firstName),
      lastNameField.safeParse(details.lastName),
      optionalPhoneField.safeParse(details.phone),
    ].find((result) => !result.success);
    if (invalid && !invalid.success) {
      setError(invalid.error.issues[0]?.message ?? 'Check the member details.');
      return;
    }
    setError(null);
    await run(async () => {
      await request(path(editing), 'PATCH', {
        firstName: details.firstName.trim(),
        lastName: details.lastName.trim(),
        phone: details.phone.trim() || null,
        gender: details.gender,
      });
      setEditing(null);
      toast.success('Member saved.');
      onChanged();
    }, 'Could not save this member.');
  }

  async function saveDates(dates: MemberDates) {
    if (!editingDates || busy) return;
    const { member, dates: saved } = editingDates;
    await run(async () => {
      await request(path(member, '/dates'), 'PATCH', {
        ...(dates.dateOfBirth !== saved.dateOfBirth
          ? { dateOfBirth: dates.dateOfBirth || null }
          : {}),
        ...(dates.weddingDate !== saved.weddingDate
          ? { weddingDate: dates.weddingDate || null }
          : {}),
      });
      setEditingDates(null);
      toast.success('Profile dates saved.');
      onChanged();
    }, 'Could not save profile dates.');
  }

  async function remove(member: AdminMember) {
    if (
      busy ||
      !(await confirm({
        message: `Permanently delete ${member.name}'s account? Their details and memberships are removed and their posts stay as a deactivated account. This is destructive and cannot be undone.`,
        confirmLabel: 'Delete member',
      }))
    )
      return;
    await run(async () => {
      await request(path(member), 'DELETE');
      toast.success('Member deleted.');
      setViewing(null);
      onChanged();
    }, 'Could not delete this member.');
  }

  async function suspend(member: AdminMember) {
    const isSuspended = member.status !== 'SUSPENDED';
    if (
      busy ||
      !(await confirm({
        message: `${isSuspended ? 'Suspend' : 'Restore'} ${member.name}'s account?`,
        confirmLabel: isSuspended ? 'Suspend account' : 'Restore account',
      }))
    )
      return;
    setError(null);
    await run(async () => {
      await request(path(member, '/suspension'), 'PATCH', { isSuspended });
      toast.success(isSuspended ? 'Account suspended.' : 'Account restored.');
      onChanged();
    }, 'Could not change suspension.');
  }

  return {
    viewing,
    setViewing,
    editing,
    setEditing,
    editingDates,
    setEditingDates,
    busy,
    error,
    edit,
    editDates,
    save,
    saveDates,
    remove,
    suspend,
  };
}

export type MemberActions = ReturnType<typeof useMemberActions>;
