import { useEffect, useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from 'sonner';
import { useAuth } from '../../common/auth/useAuth';
import { applyServerErrors, formErrorMessage } from '../../common/auth/formErrors';
import { queryClient } from '../../common/lib/queryClient';
import { errorMessage } from '../../common/lib/errors';
import { schema, type Form, empty, toForm } from './profileForm';
import { useOwnProfile } from '../../common/members/queries';
import type { OwnMember } from '../../common/members/types';
import { joinBirthday } from '../../common/members/birthday';

const fields: (keyof Form)[] = [
  'title',
  'addressByTitle',
  'bio',
  'occupation',
  'firstName',
  'lastName',
  'phone',
  'gender',
  'birthMonth',
  'birthDay',
  'ageBand',
  'weddingDate',
  'celebrationsVisible',
  'emailVisible',
  'phoneVisible',
  'occupationVisible',
];

/** Loading and saving the signed-in person's profile details. */
export function useProfileForm() {
  const { user, loading, request, updateProfile } = useAuth();
  const form = useForm<Form>({ resolver: zodResolver(schema), defaultValues: empty });
  const { reset } = form;
  const [busy, setBusy] = useState(false);
  const me = useOwnProfile(user?.id, !loading);
  // What's saved, for the completion card: the last save, or what was loaded.
  const [savedNow, setSavedMember] = useState<OwnMember | null>(null);
  const savedMember = savedNow ?? me.data ?? null;
  // Gender and the wedding date can't change once set (an admin corrects them).
  const lockedGender = Boolean(savedMember?.gender && savedMember.gender !== 'UNSPECIFIED');
  const lockedDates = { weddingDate: Boolean(savedMember?.weddingDate) };
  const loadFailed = me.isError && !me.isFetching;

  // Fill the form once from what was loaded, not on later refreshes.
  const filled = useRef(false);
  useEffect(() => {
    if (me.data === undefined || filled.current) return;
    filled.current = true;
    reset(me.data ? toForm(me.data) : empty);
  }, [me.data, reset]);

  async function save(values: Form) {
    if (busy) return;
    setBusy(true);
    try {
      const saved = await request<OwnMember>('members/me', 'PATCH', {
        title: values.title || null,
        // Only with a title.
        addressByTitle: Boolean(values.title) && values.addressByTitle,
        bio: values.bio.trim() || null,
        occupation: values.occupation.trim() || null,
        firstName: values.firstName.trim(),
        lastName: values.lastName.trim(),
        phone: values.phone.trim() || null,
        // Locked fields are left out: they can't change once set (an admin corrects them).
        gender: lockedGender ? undefined : values.gender,
        birthday: joinBirthday(values.birthMonth, values.birthDay),
        ageBand: values.ageBand || null,
        weddingDate: lockedDates.weddingDate ? undefined : values.weddingDate || null,
        celebrationsVisible: values.celebrationsVisible,
        emailVisible: values.emailVisible,
        phoneVisible: values.phoneVisible,
        occupationVisible: values.occupationVisible,
      });
      reset(toForm(saved));
      setSavedMember(saved);
      // The greeting and menus use the signed-in details.
      updateProfile({
        firstName: saved.firstName,
        lastName: saved.lastName,
        title: saved.title,
        addressByTitle: saved.addressByTitle,
      });
      // Other cards (celebrations, profile completion) read the same details.
      void queryClient.invalidateQueries({ queryKey: ['members', 'me'] });
      void queryClient.invalidateQueries({ queryKey: ['profile-completion'] });
      toast.success('Your profile was saved.');
    } catch (failure) {
      applyServerErrors(failure, fields, form.setError);
      toast.error(formErrorMessage(failure, 'Could not save your profile.', fields));
    } finally {
      setBusy(false);
    }
  }

  return {
    form,
    busy,
    savedMember,
    lockedGender,
    lockedDates,
    fetching: me.isPending || (me.isFetching && me.isError),
    loadFailed,
    error: loadFailed ? errorMessage(me.error, 'Could not load your profile.') : null,
    notice: !savedMember && me.data === null ? 'Add your name to create your profile.' : null,
    retry: () => {
      void me.refetch();
    },
    save: form.handleSubmit(save),
  };
}

export type ProfileFormState = ReturnType<typeof useProfileForm>;
