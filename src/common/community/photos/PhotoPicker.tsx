import { useId, useRef } from 'react';
import { ImagePlus, X } from 'lucide-react';
import type { PostPhotos } from './postPhotos';
import './PostPhotos.css';

/** The "add photos" button for a post box. */
export function PhotoButton({ photos }: { photos: PostPhotos }) {
  const input = useRef<HTMLInputElement>(null);
  const id = useId();
  return (
    <>
      <input
        ref={input}
        id={id}
        className="sr-only"
        type="file"
        accept="image/jpeg,image/png,image/webp"
        multiple
        tabIndex={-1}
        onChange={(event) => {
          if (event.target.files) photos.add(event.target.files);
          event.target.value = '';
        }}
      />
      <button
        type="button"
        className="post-photo-button"
        aria-label="Add photos"
        title={photos.full ? 'Up to 4 photos' : 'Add photos'}
        disabled={photos.full}
        onClick={() => input.current?.click()}
      >
        <ImagePlus size={19} aria-hidden="true" />
      </button>
    </>
  );
}

/** The photos picked for a post, each with a remove button and its upload state. */
export function PickedPhotos({ photos }: { photos: PostPhotos }) {
  if (!photos.photos.length && !photos.notice) return null;
  return (
    <div className="post-photo-picked">
      {photos.photos.length > 0 && (
        <ul>
          {photos.photos.map((photo, index) => (
            <li key={photo.key} className={photo.error ? 'has-error' : undefined}>
              <img src={photo.preview} alt="" />
              {!photo.url && !photo.error && (
                <span className="post-photo-status" role="status">
                  Uploading…
                </span>
              )}
              {photo.error && (
                <span className="post-photo-status" role="alert" title={photo.error}>
                  Failed
                </span>
              )}
              <button
                type="button"
                aria-label={`Remove photo ${index + 1}`}
                onClick={() => photos.remove(photo.key)}
              >
                <X size={14} aria-hidden="true" />
              </button>
            </li>
          ))}
        </ul>
      )}
      {photos.notice && (
        <p className="post-photo-notice" role="alert">
          {photos.notice}
        </p>
      )}
      {photos.failed && (
        <p className="post-photo-notice" role="alert">
          Remove the photo that failed, then try adding it again.
        </p>
      )}
    </div>
  );
}
