import { ImageUp } from 'lucide-react';
import { HERO_IMAGE_TYPES, HERO_ALT_MAX } from '../../../common/content/homepageApi';
import type { HeroPhotoState } from '../useHeroPhoto';

/** Choosing a photo and describing it. */
export function HeroPhotoFields({ hero, id }: { hero: HeroPhotoState; id: string }) {
  const { file, custom, busy, fileError, altError } = hero;
  return (
    <div className="homepage-fields">
      <label className="homepage-upload">
        <span className="btn btn-ghost btn-small">
          <ImageUp size={16} aria-hidden="true" />
          {file || custom ? 'Choose a different photo' : 'Upload a photo'}
        </span>
        <input
          key={hero.inputKey}
          className="sr-only"
          type="file"
          accept={HERO_IMAGE_TYPES.join(',')}
          disabled={Boolean(busy)}
          aria-describedby={`${id}-file-hint${fileError ? ` ${id}-file-error` : ''}`}
          onChange={(event) => hero.choose(event.target.files?.[0])}
        />
      </label>
      <p id={`${id}-file-hint`} className="homepage-hint">
        JPEG, PNG or WebP, up to 5 MB.{file ? ` Selected: ${file.name}` : ''}
      </p>
      {fileError && (
        <p id={`${id}-file-error`} className="error" role="alert">
          {fileError}
        </p>
      )}

      {(file || custom) && (
        <label>
          Photo description
          <input
            type="text"
            maxLength={HERO_ALT_MAX}
            value={hero.alt}
            disabled={Boolean(busy)}
            aria-invalid={Boolean(altError)}
            aria-describedby={`${id}-alt-hint${altError ? ` ${id}-alt-error` : ''}`}
            onChange={(event) => hero.setAlt(event.target.value)}
            placeholder="e.g. Members singing together at the Sunday service"
          />
          <span id={`${id}-alt-hint`} className="homepage-hint">
            Read aloud by screen readers. Say what the photo shows in a short sentence.
          </span>
          {altError && (
            <span id={`${id}-alt-error`} className="error" role="alert">
              {altError}
            </span>
          )}
        </label>
      )}
    </div>
  );
}
