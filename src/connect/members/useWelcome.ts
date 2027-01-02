import { useState } from 'react';
import { toast } from 'sonner';
import { useQuery } from '@tanstack/react-query';
import { useAuth } from '../../common/auth/useAuth';
import { saveEmailPreferences } from '../../common/notifications/api/emails';
import { errorMessage } from '../../common/lib/errors';
import { queryClient } from '../../common/lib/queryClient';
import { useOwnProfile } from '../../common/members/queries';
import { useContent } from '../../common/content/ContentContext';
import type { Fellowship, Page } from '../../common/fellowships/api/types';
import { type AboutForm, aboutChanges } from './welcomeAbout';

export type WelcomeDepartment = {
  id: string;
  name: string;
  tagline: string;
  image: string | null;
  hue: string | null;
};

const toggled = (list: string[], id: string) =>
  list.includes(id) ? list.filter((item) => item !== id) : [...list, id];

/**
 * The welcome steps the first time someone opens Oasis Connect. First their profile (gender and
 * date of birth are required), then the departments they serve in and a house fellowship, which
 * they can skip. Groups wait for the Groups page.
 */
export function useWelcome() {
  const { user, request, updateProfile } = useAuth();
  // What's already on their profile: gender, and a date of birth they can no longer change.
  const me = useOwnProfile(user?.id, Boolean(user));
  const departments = useQuery({
    queryKey: ['departments', 'public'],
    queryFn: () => request<WelcomeDepartment[]>('departments/public'),
  });
  const fellowships = useQuery({
    queryKey: ['fellowships', 'welcome'],
    queryFn: () => request<Page<Fellowship>>('fellowships?limit=50'),
  });
  const { content, directoryStatus, retryDirectory } = useContent();
  const [chosen, setChosen] = useState<string[]>([]);
  // They said they don't serve in a department (not the same as not answering yet).
  const [noDepartment, setNoDepartment] = useState(false);
  const [groups, setGroups] = useState<string[]>([]);
  // One house fellowship to start with; they can ask to join others later.
  const [fellowship, setFellowship] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  // Asked once: the weekly summary and event reminders by email (off unless ticked).
  const [emails, setEmails] = useState(false);

  /** Saves their profile and email choice. Returns false if it didn't save. */
  async function saveAbout(about: AboutForm, wantsEmails = emails) {
    if (busy) return false;
    setEmails(wantsEmails);
    setBusy(true);
    try {
      await request('members/me', 'PATCH', aboutChanges(about));
      await queryClient.invalidateQueries({ queryKey: ['members', 'me'] });
      if (wantsEmails)
        await saveEmailPreferences({ weeklySummary: true, eventReminders: true }).catch(() =>
          toast.error('Your email choice wasn’t saved. You can turn it on in your profile.'),
        );
      return true;
    } catch (failure) {
      toast.error(errorMessage(failure, 'Something went wrong. Please try again.'));
      return false;
    } finally {
      setBusy(false);
    }
  }

  /** Step two: asks to join what they picked (unless they skip), then finishes. */
  async function finish(skip: boolean) {
    if (busy) return;
    setBusy(true);
    try {
      const picked = skip ? [] : chosen;
      const house = skip ? null : fellowship;
      const pickedGroups = skip ? [] : groups;
      const [results, houseResult, groupResults] = await Promise.all([
        Promise.allSettled(
          picked.map((id) => request(`departments/${encodeURIComponent(id)}/join`, 'POST')),
        ),
        house
          ? request(`fellowships/${encodeURIComponent(house)}/membership-requests`, 'POST', {})
              .then(() => true)
              .catch(() => false)
          : Promise.resolve(null),
        Promise.allSettled(
          pickedGroups.map((id) =>
            request<{ status: 'member' | 'pending' }>(
              `groups/${encodeURIComponent(id)}/join`,
              'POST',
            ),
          ),
        ),
      ]);
      const { onboardedAt } = await request<{ onboardedAt: string }>(
        'members/me/onboarding',
        'POST',
      );
      updateProfile({ onboardedAt });
      const missed = [
        ...(departments.data ?? [])
          .filter((item) =>
            picked.some((id, i) => id === item.id && results[i].status === 'rejected'),
          )
          .map((item) => item.name),
        ...content.groups
          .filter((item) =>
            pickedGroups.some(
              (id, i) => id === item.backendId && groupResults[i].status === 'rejected',
            ),
          )
          .map((item) => item.name),
        ...(houseResult === false
          ? (fellowships.data?.items ?? [])
              .filter((item) => item.id === house)
              .map((item) => item.name)
          : []),
      ];
      const joined = groupResults.filter(
        (result) => result.status === 'fulfilled' && result.value.status === 'member',
      ).length;
      if (joined) window.dispatchEvent(new Event('group-membership-changed'));
      const sent = picked.length + (house ? 1 : 0) + pickedGroups.length - joined - missed.length;
      if (missed.length)
        toast.error(
          `We couldn’t send your request to ${missed.join(', ')}. You can try again from Departments or House fellowships.`,
        );
      else if (sent)
        toast.success(
          `${joined ? `You joined ${joined === 1 ? 'a group' : `${joined} groups`}, and ${sent === 1 ? 'your request was' : 'your requests were'}` : sent === 1 ? 'Your request was' : 'Your requests were'} sent; a leader will confirm you.`,
        );
      else if (joined)
        toast.success(
          `Welcome to Oasis Connect! You joined ${joined === 1 ? 'a group' : `${joined} groups`}.`,
        );
      else toast.success('Welcome to Oasis Connect!');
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
    fellowships: fellowships.data?.items ?? null,
    fellowshipsFailed: fellowships.isError,
    chosen,
    toggle: (id: string) => {
      setNoDepartment(false);
      setChosen((current) => toggled(current, id));
    },
    noDepartment,
    /** "I'm not in a department": clears any departments they picked. */
    toggleNoDepartment: () => {
      setChosen([]);
      setNoDepartment((current) => !current);
    },
    /** Every group; those you can't join here are shown but can't be picked. */
    groups: content.groups.filter((item) => item.backendId),
    groupsStatus: directoryStatus.groups,
    retryGroups: () => retryDirectory('groups'),
    chosenGroups: groups,
    toggleGroup: (id: string) => setGroups((current) => toggled(current, id)),
    fellowship,
    pickFellowship: (id: string) => setFellowship((current) => (current === id ? null : id)),
    emails,
    setEmails,
    busy,
    saveAbout,
    finish,
  };
}

export type WelcomeState = ReturnType<typeof useWelcome>;
