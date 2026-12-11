import { useState } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from 'sonner';
import { applyServerErrors, formErrorMessage } from '../../common/auth/formErrors';
import type { MemberOption } from '../../common/components/MemberSelect';
import { createFellowship, updateFellowship } from '../../common/fellowships/api/fellowships';
import type { CreateFellowshipInput, Fellowship } from '../../common/fellowships/api/types';
import { currentTimezone, createSchema, type CreateValues } from './fellowshipForm';

export function useFellowshipForm({
  fellowship,
  address,
  onCreated,
}: {
  fellowship?: Fellowship;
  address?: string | null;
  onCreated: (fellowship: Fellowship) => void;
}) {
  const [creating, setCreating] = useState(false);
  const [leader, setLeader] = useState<MemberOption | null>(
    fellowship?.leader
      ? { id: fellowship.leader.memberId, name: fellowship.leader.displayName }
      : null,
  );
  const {
    register,
    handleSubmit,
    control,
    setError: setFieldError,
    formState: { errors },
  } = useForm<CreateValues>({
    resolver: zodResolver(createSchema),
    defaultValues: fellowship
      ? {
          name: fellowship.name,
          description: fellowship.description,
          area: fellowship.area,
          meetingDayOfWeek: fellowship.meetingDayOfWeek,
          meetingStartTime: fellowship.meetingStartTime,
          timezone: fellowship.timezone,
          meetingMode: fellowship.meetingMode,
          onlineMeetingUrl: fellowship.onlineMeetingUrl ?? '',
          venueName: fellowship.venueName ?? '',
          address: address ?? '',
        }
      : {
          name: '',
          description: '',
          area: '',
          meetingDayOfWeek: 5,
          meetingStartTime: '19:00',
          timezone: currentTimezone,
          meetingMode: 'IN_PERSON',
          onlineMeetingUrl: '',
          venueName: '',
          address: '',
        },
  });
  const mode = useWatch({ control, name: 'meetingMode' });

  async function submit(form: CreateValues) {
    if (creating) return;
    const input: CreateFellowshipInput = {
      name: form.name.trim(),
      description: form.description.trim(),
      area: form.area.trim(),
      meetingDayOfWeek: form.meetingDayOfWeek,
      meetingStartTime: form.meetingStartTime,
      timezone: form.timezone.trim(),
      meetingMode: mode,
      ...(mode !== 'IN_PERSON' && form.onlineMeetingUrl.trim()
        ? { onlineMeetingUrl: form.onlineMeetingUrl.trim() }
        : {}),
      ...(mode !== 'ONLINE' && form.address.trim() ? { address: form.address.trim() } : {}),
      ...(mode !== 'ONLINE' && form.venueName.trim() ? { venueName: form.venueName.trim() } : {}),
      leaderMemberId: leader?.id ?? null,
    };
    setCreating(true);
    try {
      const saved = fellowship
        ? await updateFellowship(fellowship.id, input)
        : await createFellowship(input);
      toast.success(fellowship ? 'Fellowship updated.' : 'Fellowship created.');
      onCreated(saved);
    } catch (failure) {
      const fields: (keyof CreateValues)[] = [
        'name',
        'description',
        'area',
        'meetingDayOfWeek',
        'meetingStartTime',
        'timezone',
        'meetingMode',
        ...(mode !== 'IN_PERSON' ? ['onlineMeetingUrl' as const] : []),
        ...(mode !== 'ONLINE' ? ['address' as const, 'venueName' as const] : []),
      ];
      applyServerErrors(failure, fields, setFieldError);
      toast.error(formErrorMessage(failure, 'The fellowship could not be saved.', fields));
    } finally {
      setCreating(false);
    }
  }

  return { register, errors, mode, leader, setLeader, creating, onSubmit: handleSubmit(submit) };
}

export type FellowshipFormState = ReturnType<typeof useFellowshipForm>;
