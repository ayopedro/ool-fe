import { useId, useRef, useState } from 'react';
import { toast } from 'sonner';
import { ImagePlus, Trash2 } from 'lucide-react';
import { useAuth } from '../../common/auth/useAuth';
import { errorMessage } from '../../common/lib/errors';
import './ImageUpload.css';

const TYPES = ['image/jpeg', 'image/png', 'image/webp'];
export type UploadFolder = 'events' | 'announcements' | 'groups' | 'departments' | 'homepage';

/**
 * Upload a picture to the church's storage and get its address back. Shows the current picture
 * with Change and Remove; empty `value` means no picture.
 */
export function ImageUpload({
  value,
  onChange,
  folder,
  label,
  hint,
  disabled = false,
}: {
  value: string;
  onChange: (url: string) => void;
  folder: UploadFolder;
  label: string;
  hint?: string;
  disabled?: boolean;
}) {
  const { request } = useAuth();
  const id = useId();
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [broken, setBroken] = useState<string | null>(null);

  async function upload(file: File | undefined) {
    if (!file || busy) return;
    if (!TYPES.includes(file.type)) {
      toast.error('Choose a JPEG, PNG or WebP image.');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.error('Choose an image under 5 MB.');
      return;
    }
    setBusy(true);
    try {
      const form = new FormData();
      form.append('file', file);
      const result = await request<{ url: string }>(
        `uploads/images?folder=${folder}`,
        'POST',
        form,
      );
      if (!/^https:\/\//.test(result?.url ?? ''))
        throw new Error('The upload returned an unexpected address.');
      onChange(result.url);
    } catch (failure) {
      toast.error(errorMessage(failure, 'The image could not be uploaded.'));
    } finally {
      setBusy(false);
      if (input.current) input.current.value = '';
    }
  }

  return (
    <div className="image-upload">
      <span className="image-upload-label" id={`${id}-label`}>
        {label}
      </span>
      <div className={`image-upload-box${value ? ' has-image' : ''}`}>
        {value && broken !== value ? (
          <img src={value} alt="" onError={() => setBroken(value)} />
        ) : (
          <span className="image-upload-empty">
            <ImagePlus size={22} aria-hidden="true" />
            {value ? 'The picture couldn’t be shown' : 'No picture yet'}
          </span>
        )}
        <div className="image-upload-actions">
          <label className={`btn btn-small${busy || disabled ? ' is-disabled' : ''}`}>
            <ImagePlus size={15} aria-hidden="true" />
            {busy ? 'Uploading…' : value ? 'Change' : 'Upload a picture'}
            <input
              ref={input}
              className="sr-only"
              type="file"
              accept={TYPES.join(',')}
              disabled={busy || disabled}
              aria-labelledby={`${id}-label`}
              aria-describedby={hint ? `${id}-hint` : undefined}
              onChange={(event) => {
                void upload(event.target.files?.[0]);
              }}
            />
          </label>
          {value && (
            <button
              className="btn btn-small btn-ghost"
              type="button"
              disabled={busy || disabled}
              onClick={() => onChange('')}
            >
              <Trash2 size={15} aria-hidden="true" />
              Remove
            </button>
          )}
        </div>
      </div>
      <span className="image-upload-hint" id={`${id}-hint`}>
        {hint ?? 'JPEG, PNG or WebP, up to 5 MB.'}
      </span>
    </div>
  );
}
