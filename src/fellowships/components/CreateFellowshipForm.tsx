import { useState } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { toast } from 'sonner';
import { applyServerErrors, formErrorMessage } from '../../auth/formErrors';
import { FormError } from '../../components/FormError';
import { MemberSelect, type MemberOption } from '../../components/MemberSelect';
import { createFellowship, updateFellowship } from '../api/fellowships';
import type { CreateFellowshipInput, Fellowship } from '../api/fellowships';

const meetingDays = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const currentTimezone = Intl.DateTimeFormat().resolvedOptions().timeZone || 'Europe/London';

function validUrl(value: string) {
  try {
    const url = new URL(value);
    return url.protocol === 'https:' || url.protocol === 'http:';
  } catch {
    return false;
  }
}

const createSchema = z
  .object({
    name: z.string().trim().min(1, 'Enter a fellowship name.').max(200),
    description: z.string().trim().min(1, 'Enter a description.').max(10000),
    area: z.string().trim().min(1, 'Enter an area.').max(120),
    meetingDayOfWeek: z.number().int().min(0).max(6),
    meetingStartTime: z.string().min(1, 'Enter a start time.'),
    timezone: z
      .string()
      .trim()
      .min(1, 'Enter a time zone.')
      .refine((value) => {
        try {
          new Intl.DateTimeFormat('en', { timeZone: value });
          return true;
        } catch {
          return false;
        }
      }, 'Enter a valid IANA time zone, such as Europe/London.'),
    meetingMode: z.enum(['ONLINE', 'IN_PERSON', 'HYBRID']),
    onlineMeetingUrl: z.string().max(2048),
    venueName: z.string().max(200),
    address: z.string().max(1000),
  })
  .superRefine((value, ctx) => {
    if (value.meetingMode !== 'IN_PERSON' && !validUrl(value.onlineMeetingUrl.trim())) {
      ctx.addIssue({
        code: 'custom',
        path: ['onlineMeetingUrl'],
        message: 'Enter a valid online meeting link beginning with http:// or https://.',
      });
    }
  });
type CreateValues = z.infer<typeof createSchema>;
export function CreateFellowshipForm({
  onCreated,
  onCancel,
  fellowship,
  address,
}: {
  onCreated: (fellowship: Fellowship) => void;
  onCancel?: () => void;
  fellowship?: Fellowship;
  address?: string | null;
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

  return (
    <form
      id="create-fellowship-form"
      className="cms-editor admin-modal-form fellowship-create-form"
      onSubmit={handleSubmit(submit)}
      noValidate
    >
      <label>
        Fellowship name
        <input
          {...register('name')}
          aria-invalid={Boolean(errors.name)}
          aria-describedby={errors.name ? 'fellowship-name-error' : undefined}
          required
          maxLength={200}
          placeholder="e.g. Portswood House Fellowship"
        />
        <FormError id="fellowship-name-error" message={errors.name?.message} />
      </label>
      <label>
        Area
        <input
          {...register('area')}
          aria-invalid={Boolean(errors.area)}
          aria-describedby={errors.area ? 'fellowship-area-error' : undefined}
          required
          maxLength={120}
          placeholder="Neighbourhood or town"
        />
        <FormError id="fellowship-area-error" message={errors.area?.message} />
      </label>
      <label>
        About this fellowship
        <textarea
          {...register('description')}
          aria-invalid={Boolean(errors.description)}
          aria-describedby={errors.description ? 'fellowship-description-error' : undefined}
          rows={3}
          required
          maxLength={10000}
        />
        <FormError id="fellowship-description-error" message={errors.description?.message} />
      </label>
      <div className="fellowship-leader-field">
        <span id="fellowship-leader-label" className="fellowship-leader-label">
          Leader <span className="fellowship-field-hint">Optional</span>
        </span>
        <MemberSelect
          value={leader}
          onChange={setLeader}
          labelledBy="fellowship-leader-label"
          clearLabel="No leader"
          disabled={creating}
        />
        {fellowship && (
          <span className="fellowship-field-hint">
            Changing the leader does not remove the previous leader from the fellowship.
          </span>
        )}
      </div>
      <div className="fellowship-form-row">
        <label>
          Meeting day
          <select {...register('meetingDayOfWeek', { valueAsNumber: true })}>
            {meetingDays.map((day, index) => (
              <option value={index} key={day}>
                {day}
              </option>
            ))}
          </select>
        </label>
        <label>
          Start time
          <input
            {...register('meetingStartTime')}
            aria-invalid={Boolean(errors.meetingStartTime)}
            type="time"
            required
          />
          <FormError id="fellowship-time-error" message={errors.meetingStartTime?.message} />
        </label>
        <label>
          Time zone
          <input
            {...register('timezone')}
            aria-invalid={Boolean(errors.timezone)}
            aria-describedby={errors.timezone ? 'fellowship-zone-error' : undefined}
            required
          />
          <FormError id="fellowship-zone-error" message={errors.timezone?.message} />
        </label>
      </div>
      <label>
        Meeting format
        <select {...register('meetingMode')}>
          <option value="IN_PERSON">In person</option>
          <option value="ONLINE">Online</option>
          <option value="HYBRID">Online and in person</option>
        </select>
      </label>
      {mode !== 'IN_PERSON' && (
        <label>
          Online meeting link
          <input
            {...register('onlineMeetingUrl')}
            aria-invalid={Boolean(errors.onlineMeetingUrl)}
            aria-describedby={errors.onlineMeetingUrl ? 'fellowship-url-error' : undefined}
            type="url"
            required
            maxLength={2048}
            placeholder="https://"
          />
          <FormError id="fellowship-url-error" message={errors.onlineMeetingUrl?.message} />
        </label>
      )}
      {mode !== 'ONLINE' && (
        <>
          <label>
            Venue name <span className="fellowship-field-hint">Optional</span>
            <input {...register('venueName')} maxLength={200} />
          </label>
          <label>
            Meeting address{' '}
            <span className="fellowship-field-hint">
              Optional; only signed-in members can see it
            </span>
            <textarea {...register('address')} rows={2} maxLength={1000} />
          </label>
        </>
      )}
      <div className="cms-actions">
        {onCancel && (
          <button className="btn btn-ghost btn-small" type="button" onClick={onCancel}>
            Cancel
          </button>
        )}
        <button className="btn btn-small" type="submit" disabled={creating}>
          {creating ? 'Saving…' : fellowship ? 'Save changes' : 'Create fellowship'}
        </button>
      </div>
    </form>
  );
}
