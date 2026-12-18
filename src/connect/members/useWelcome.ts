import { useState } from 'react';
import { toast } from 'sonner';
import { useQuery } from '@tanstack/react-query';
import { useAuth } from '../../common/auth/useAuth';
import { isWorker } from '../../common/auth/permissions';
import { saveEmailPreferences } from '../../common/notifications/api/emails';
import { errorMessage } from '../../common/lib/errors';
import { queryClient } from '../../common/lib/queryClient';
import { useOwnProfile } from '../../common/members/queries';
import { type AboutForm, aboutChanges } from './welcomeAbout';

export type WelcomeDepartment = {
  id: string;
  name: string;
  tagline: string;
  image: string | null;
  hue: string | null;
};
export type WelcomeGroup = WelcomeDepartment & {
  access: string;
  isPrivate?: boolean;
  gender?: string | null;
};

const toggled = (list: string[], id: string) =>
  list.includes(id) ? list.filter((item) => item !== id) : [...list, id];

/**
 * What someone picks the first time they open Oasis Connect, and sending it. Gender and date of
 * birth are required; departments, groups and emails can be skipped.
 */
export function useWelcome() {
  const { user, request, updateProfile } = useAuth();
  // What's already on their profile: gender, and a date of birth they can no longer change.
  const me = useOwnProfile(user?.id, Boolean(user));
  const departments = useQuery({
    queryKey: ['departments', 'public'],
    queryFn: () => request<WelcomeDepartment[]>('departments/public'),
  });
  const groups = useQuery({
    queryKey: ['groups', 'public'],
    queryFn: () => request<WelcomeGroup[]>('groups'),
  });
  const [chosen, setChosen] = useState<string[]>([]);
  const [chosenGroups, setChosenGroups] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  // Asked once here: the weekly summary and event reminders by email (off unless ticked).
  const [emails, setEmails] = useState(false);

  // Groups they can join or ask to join now. Closed groups take requests from workers only, and
  // men's or women's groups need a gender on their profile first, so those wait for Groups.
  const worker = isWorker(user);
  const joinable =
    groups.data?.filter(
      (group) =>
        !group.isPrivate &&
        !group.gender &&
        (group.access === 'open' || (worker && (group.access === 'closed' || group.access === ''))),
    ) ?? null;

  async function join(picked: string[], pickedGroups: string[]) {
    return Promise.all([
      Promise.allSettled(
        picked.map((id) => request(`departments/${encodeURIComponent(id)}/join`, 'POST')),
      ),
      Promise.allSettled(
        pickedGroups.map((id) =>
          request<{ status: 'member' | 'pending' }>(
            `groups/${encodeURIComponent(id)}/join`,
            'POST',
          ),
        ),
      ),
    ]);
  }

  /** Saves their gender, date of birth and sharing choice, then the rest unless they skip it. */
  async function finish(skip: boolean, about: AboutForm) {
    if (busy) return;
    setBusy(true);
    try {
      await request('members/me', 'PATCH', aboutChanges(about, me.data));
      void queryClient.invalidateQueries({ queryKey: ['members', 'me'] });
      const picked = skip ? [] : chosen;
      const pickedGroups = skip ? [] : chosenGroups;
      const [results, groupResults] = await join(picked, pickedGroups);
      const missed = picked.filter((_, index) => results[index].status === 'rejected');
      const missedGroups = pickedGroups.filter(
        (_, index) => groupResults[index].status === 'rejected',
      );
      if (!skip && emails)
        await saveEmailPreferences({ weeklySummary: true, eventReminders: true }).catch(() =>
          toast.error('Your email choice wasn’t saved. You can turn it on in your profile.'),
        );
      const { onboardedAt } = await request<{ onboardedAt: string }>(
        'members/me/onboarding',
        'POST',
      );
      updateProfile({ onboardedAt });
      const missedNames = [
        ...(departments.data?.filter((item) => missed.includes(item.id)) ?? []),
        ...(groups.data?.filter((item) => missedGroups.includes(item.id)) ?? []),
      ].map((item) => item.name);
      const settled = (status: 'member' | 'pending') =>
        groupResults.filter(
          (result) => result.status === 'fulfilled' && result.value.status === status,
        ).length;
      const joined = settled('member');
      const asked = picked.length - missed.length + settled('pending');
      if (missedNames.length) {
        toast.error(
          `We couldn’t send your request to ${missedNames.join(', ')}. You can try again from Departments or Groups.`,
        );
      } else if (joined || asked) {
        toast.success(
          [
            joined ? `You joined ${joined === 1 ? '1 group' : `${joined} groups`}.` : '',
            asked
              ? `${asked === 1 ? 'Your request was' : 'Your requests were'} sent; a leader will confirm you.`
              : '',
          ]
            .filter(Boolean)
            .join(' '),
        );
      } else toast.success('Welcome to Oasis Connect!');
    } catch (failure) {
      toast.error(errorMessage(failure, 'Something went wrong. Please try again.'));
    } finally {
      setBusy(false);
    }
  }

  return {
    user,
    /** Their profile, once loaded (null if they have none yet). */
    me: me.data,
    meLoading: me.isPending,
    departments: departments.data ?? null,
    departmentsFailed: departments.isError,
    joinable,
    groupsFailed: groups.isError,
    chosen,
    toggle: (id: string) => setChosen((current) => toggled(current, id)),
    chosenGroups,
    toggleGroup: (id: string) => setChosenGroups((current) => toggled(current, id)),
    emails,
    setEmails,
    busy,
    finish,
  };
}

export type WelcomeState = ReturnType<typeof useWelcome>;
