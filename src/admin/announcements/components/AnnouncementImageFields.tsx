import type { FieldErrors, UseFormRegister } from 'react-hook-form';
import { FormError } from '../../../common/components/FormError';
import type { Values } from '../announcementForm';

export function AnnouncementImageFields({
  initial,
  image,
  setImage,
  removeImage,
  setRemoveImage,
  fileError,
  setFileError,
  register,
  errors,
}: {
  initial: { imageUrl: string | null; imageAlt: string | null };
  image: File | null;
  setImage: (image: File | null) => void;
  removeImage: boolean;
  setRemoveImage: (remove: boolean) => void;
  fileError: string | null;
  setFileError: (error: string | null) => void;
  register: UseFormRegister<Values>;
  errors: FieldErrors<Values>;
}) {
  return (
    <>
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
            placeholder="e.g. Members singing together at the Sunday service"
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
    </>
  );
}
