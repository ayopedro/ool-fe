import { useState } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from 'sonner';
import { applyServerErrors, formErrorMessage } from '../../common/auth/formErrors';
import { useConfirmation } from '../../common/components/useConfirmation';
import {
  type Group,
  type GroupValues,
  groupFormSchema,
  saveGroup,
} from '../../common/groups/api/groups';
import { empty, fields } from './groupForm';

const valuesOf = (group: Group): GroupValues => ({
  name: group.name,
  tagline: group.tagline,
  description: group.description,
  leader: group.leader,
  activities: group.activities,
  image: group.image ?? '',
  audience: group.audience ?? '',
  hue: group.hue ?? '',
  access: group.access,
  allowRota: Boolean(group.allowRota),
  isPrivate: Boolean(group.isPrivate),
  gender: group.gender ?? '',
});

/** Creating a group, or editing one. */
export function useGroupEditor(group: Group | null, onSaved: (group: Group) => void) {
  const confirm = useConfirmation();
  const defaults = group ? valuesOf(group) : empty;
  const form = useForm<GroupValues>({
    resolver: zodResolver(groupFormSchema(group)),
    defaultValues: defaults,
  });
  const { control, setError: setFieldError } = form;
  const image = useWatch({ control, name: 'image' });
  const isPrivate = useWatch({ control, name: 'isPrivate' });
  const gender = useWatch({ control, name: 'gender' });
  // The switch for a men-only or women-only group; the choice shows when it's on.
  const [genderOnly, setGenderOnly] = useState(Boolean(defaults.gender));
  const [busy, setBusy] = useState(false);

  async function submit(values: GroupValues) {
    if (busy) return;
    if (genderOnly && !values.gender) {
      setFieldError('gender', { type: 'manual', message: 'Choose men or women.' });
      return;
    }
    if (!genderOnly) values = { ...values, gender: '' };
    if (
      group &&
      values.isPrivate &&
      !group.isPrivate &&
      !(await confirm({
        message:
          'Make this group private? It will be hidden from non-members and all pending join requests will be cancelled.',
        confirmLabel: 'Make private',
      }))
    )
      return;
    setBusy(true);
    try {
      onSaved(await saveGroup(values, group ?? undefined));
    } catch (failure) {
      applyServerErrors(failure, fields, setFieldError);
      toast.error(formErrorMessage(failure, 'The group could not be saved.', fields));
    } finally {
      setBusy(false);
    }
  }

  return {
    group,
    form,
    image,
    isPrivate,
    gender,
    genderOnly,
    setGenderOnly,
    busy,
    submit: form.handleSubmit(submit),
  };
}

export type GroupEditorState = ReturnType<typeof useGroupEditor>;
