import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { applyServerErrors } from '../../../common/auth/formErrors';
import { FormError } from '../../../common/components/FormError';
import { Link } from 'react-router-dom';
import { type AnnouncementEdit, schema, type Values } from '../announcementForm';
import { AnnouncementImageFields } from './AnnouncementImageFields';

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
          placeholder="e.g. Carol service this Sunday"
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
          placeholder="e.g. Join us for carols and mince pies after the service."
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
          placeholder="e.g. Main hall"
          {...register('location')}
          aria-invalid={Boolean(errors.location)}
          aria-describedby={errors.location ? 'announcement-location-error' : undefined}
          maxLength={500}
        />
        <FormError id="announcement-location-error" message={errors.location?.message} />
      </label>
      <AnnouncementImageFields
        initial={initial}
        image={image}
        setImage={setImage}
        removeImage={removeImage}
        setRemoveImage={setRemoveImage}
        fileError={fileError}
        setFileError={setFileError}
        register={register}
        errors={errors}
      />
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
