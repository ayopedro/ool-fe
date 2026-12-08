import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { applyServerErrors } from '../../auth/formErrors';
import { FormError } from '../../components/FormError';
import { Link } from 'react-router-dom';

export type AnnouncementEdit = {
  title: string;
  body: string;
  date: string;
  time: string;
  location: string;
  imageAlt: string;
  image: File | null;
  removeImage: boolean;
};

const schema = z.object({
  title: z.string().trim().min(1, 'Enter a title.').max(200),
  body: z.string().max(5000),
  date: z.string(),
  time: z.string().regex(/^$|^([01]\d|2[0-3]):[0-5]\d$/, 'Enter a valid time.'),
  location: z.string().max(500),
  imageAlt: z.string().max(500),
});
type Values = z.infer<typeof schema>;

export function AnnouncementEditor({
  initial,
  eventPath,
  saving,
  error,
  failure,
  onSave,
  onCancel,
}: {
  initial: {
    title: string;
    body: string;
    date: string | null;
    time?: string | null;
    location: string | null;
    imageUrl: string | null;
    imageAlt: string | null;
  };
  eventPath?: string | null;
  saving: boolean;
  error: string | null;
  failure: unknown;
  onSave: (values: AnnouncementEdit) => void;
  onCancel: () => void;
}) {
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: {
      title: initial.title,
      body: initial.body,
      date: initial.date ?? '',
      time: initial.time ?? '',
      location: initial.location ?? '',
      imageAlt: initial.imageAlt ?? '',
    },
  });
  const [image, setImage] = useState<File | null>(null);
  const [removeImage, setRemoveImage] = useState(false);
  const [fileError, setFileError] = useState<string | null>(null);

  useEffect(() => {
    applyServerErrors(failure, ['title', 'body', 'date', 'time', 'location', 'imageAlt'], setError);
  }, [failure, setError]);

  return (
    <form
      className="cms-editor"
      onSubmit={handleSubmit((values) => {
        if (fileError) return;
        onSave({
          title: values.title.trim(),
          body: values.body.trim(),
          date: values.date,
          time: values.time,
          location: values.location.trim(),
          imageAlt: values.imageAlt.trim(),
          image,
          removeImage,
        });
      })}
      noValidate
    >
      <h2>Announcement draft</h2>
      {eventPath && (
        <p>
          This announcement links to the{' '}
          <Link className="link" to={eventPath} target="_blank" rel="noopener noreferrer">
            event details
          </Link>
          .
        </p>
      )}
      <label>
        Title
        <input
          {...register('title')}
          aria-invalid={Boolean(errors.title)}
          aria-describedby={errors.title ? 'announcement-title-error' : undefined}
          required
          maxLength={200}
        />
        <FormError id="announcement-title-error" message={errors.title?.message} />
      </label>
      <label>
        Message
        <textarea
          {...register('body')}
          aria-invalid={Boolean(errors.body)}
          aria-describedby={errors.body ? 'announcement-body-error' : undefined}
          maxLength={5000}
          rows={6}
        />
        <FormError id="announcement-body-error" message={errors.body?.message} />
      </label>
      <label>
        Date (optional)
        <input
          {...register('date')}
          aria-invalid={Boolean(errors.date)}
          aria-describedby={errors.date ? 'announcement-date-error' : undefined}
          type="date"
        />
        <FormError id="announcement-date-error" message={errors.date?.message} />
      </label>
      <label>
        Time (optional)
        <input
          {...register('time')}
          aria-invalid={Boolean(errors.time)}
          aria-describedby={errors.time ? 'announcement-time-error' : undefined}
          type="time"
        />
        <FormError id="announcement-time-error" message={errors.time?.message} />
      </label>
      <label>
        Location (optional)
        <input
          {...register('location')}
          aria-invalid={Boolean(errors.location)}
          aria-describedby={errors.location ? 'announcement-location-error' : undefined}
          maxLength={500}
        />
        <FormError id="announcement-location-error" message={errors.location?.message} />
      </label>
      {initial.imageUrl && !removeImage && (
        <img className="cms-event-image" src={initial.imageUrl} alt={initial.imageAlt ?? ''} />
      )}
      <label>
        Image (optional)
        <input
          type="file"
          accept="image/jpeg,image/png,image/webp"
          aria-invalid={Boolean(fileError)}
          aria-describedby={`announcement-image-hint${fileError ? ' announcement-file-error' : ''}`}
          onChange={(event) => {
            const file = event.target.files?.[0] ?? null;
            setFileError(
              file &&
                (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type) ||
                  file.size > 5 * 1024 * 1024)
                ? 'Choose a JPEG, PNG or WebP image up to 5 MiB.'
                : null,
            );
            setImage(file);
            setRemoveImage(false);
          }}
        />
        <span className="small" id="announcement-image-hint">
          JPEG, PNG or WebP, up to 5 MiB. Uploaded images are publicly accessible before
          publication.
        </span>
        <FormError id="announcement-file-error" message={fileError ?? undefined} />
      </label>
      {(image || (initial.imageUrl && !removeImage)) && (
        <label>
          Image description (optional)
          <input
            {...register('imageAlt')}
            aria-invalid={Boolean(errors.imageAlt)}
            aria-describedby={errors.imageAlt ? 'announcement-alt-error' : undefined}
            maxLength={500}
          />
          <FormError id="announcement-alt-error" message={errors.imageAlt?.message} />
        </label>
      )}
      {initial.imageUrl && !image && (
        <label className="cms-checkbox">
          <input
            type="checkbox"
            checked={removeImage}
            onChange={(event) => setRemoveImage(event.target.checked)}
          />{' '}
          Remove current image
        </label>
      )}
      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}
      <div className="cms-actions">
        <button className="btn btn-small" type="submit" disabled={saving}>
          {saving ? 'Saving…' : 'Save draft'}
        </button>
        <button
          className="btn btn-ghost btn-small"
          type="button"
          disabled={saving}
          onClick={onCancel}
        >
          Cancel
        </button>
      </div>
    </form>
  );
}
