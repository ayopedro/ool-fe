import type { UseFormReturn } from 'react-hook-form';
import { FormError } from '../../../common/components/FormError';
import { ImageUpload } from '../../components/ImageUpload';
import type { EventForm } from '../../../common/calendar/eventForm';

type TextField = 'location' | 'imageAlt' | 'calendarUrl' | 'registrationUrl';

/** Where it is, what it's about, its picture and links. */
export function EventDetailsFields({
  form,
  image,
  busy,
}: {
  form: UseFormReturn<EventForm>;
  image: string | undefined;
  busy: boolean;
}) {
  const {
    register,
    setValue,
    formState: { errors },
  } = form;
  const input = (
    name: TextField,
    id: string,
    props: { maxLength: number; url?: boolean; placeholder: string },
  ) => (
    <>
      <input
        placeholder={props.placeholder}
        {...register(name)}
        aria-invalid={Boolean(errors[name])}
        aria-describedby={errors[name] ? id : undefined}
        maxLength={props.maxLength}
        {...(props.url ? { type: 'url', pattern: 'https?://.+' } : {})}
      />
      <FormError id={id} message={errors[name]?.message} />
    </>
  );
  return (
    <>
      <label>
        Location (optional)
        {input('location', 'event-location-error', {
          maxLength: 500,
          placeholder: 'e.g. Main hall',
        })}
      </label>
      <label>
        Details (optional)
        <textarea
          placeholder="What’s happening, and who it’s for"
          {...register('description')}
          aria-invalid={Boolean(errors.description)}
          aria-describedby={errors.description ? 'event-description-error' : undefined}
          maxLength={5000}
        />
        <FormError id="event-description-error" message={errors.description?.message} />
      </label>
      <div>
        <ImageUpload
          label="Event picture (optional)"
          folder="events"
          value={image ?? ''}
          disabled={busy}
          hint="Shown on the event page, the calendar and the feed&rsquo;s Coming up list."
          onChange={(url) => setValue('image', url, { shouldDirty: true, shouldValidate: true })}
        />
        <FormError id="event-image-error" message={errors.image?.message} />
      </div>
      <label>
        Image description (optional)
        {input('imageAlt', 'event-alt-error', {
          maxLength: 500,
          placeholder: 'e.g. The choir singing at the carol service',
        })}
      </label>
      <label>
        Calendar link (optional)
        {input('calendarUrl', 'event-calendar-error', {
          maxLength: 2048,
          url: true,
          placeholder: 'https://…',
        })}
      </label>
      <label>
        Registration link (optional)
        {input('registrationUrl', 'event-registration-error', {
          maxLength: 2048,
          url: true,
          placeholder: 'https://…',
        })}
      </label>
    </>
  );
}
