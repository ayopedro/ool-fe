import { FormError } from '../../../common/components/FormError';
import { meetingDays } from '../fellowshipForm';
import type { FellowshipFormState } from '../useFellowshipForm';

export function FellowshipMeetingFields({
  form: { register, errors, mode },
}: {
  form: FellowshipFormState;
}) {
  return (
    <>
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
            placeholder="e.g. Europe/London"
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
            <input
              placeholder="e.g. The Hart family home"
              {...register('venueName')}
              maxLength={200}
            />
          </label>
          <label>
            Meeting address{' '}
            <span className="fellowship-field-hint">
              Optional; only signed-in members can see it
            </span>
            <textarea
              placeholder="e.g. 12 Church Road, Southampton SO15 2AB"
              {...register('address')}
              rows={2}
              maxLength={1000}
            />
          </label>
        </>
      )}
    </>
  );
}
