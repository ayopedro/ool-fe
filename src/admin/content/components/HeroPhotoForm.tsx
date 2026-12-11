import { useId } from 'react';
import { RotateCcw } from 'lucide-react';
import { Loading } from '../../../common/components/Loading';
import { useHeroPhoto } from '../useHeroPhoto';
import { HeroPreview } from './HeroPreview';
import { HeroPhotoFields } from './HeroPhotoFields';

export function HeroPhotoForm() {
  const id = useId();
  const hero = useHeroPhoto();
  const { file, custom, dirty, busy } = hero;

  if (hero.loadError)
    return (
      <div role="alert">
        <p>{hero.loadError}</p>
        <button className="btn" type="button" onClick={hero.retry}>
          Try again
        </button>
      </div>
    );
  if (!hero.settings) return <Loading>Loading homepage settings…</Loading>;

  return (
    <form
      className="homepage-form"
      onSubmit={(event) => {
        void hero.save(event);
      }}
      noValidate
    >
      <HeroPreview hero={hero} id={id} />
      <HeroPhotoFields hero={hero} id={id} />
      <div className="homepage-actions">
        {(file || custom) && (
          <button className="btn" type="submit" disabled={Boolean(busy) || !dirty}>
            {busy === 'save'
              ? file
                ? 'Uploading…'
                : 'Saving…'
              : file
                ? 'Save photo'
                : 'Save description'}
          </button>
        )}
        {dirty && (
          <button
            className="btn btn-ghost"
            type="button"
            disabled={Boolean(busy)}
            onClick={hero.discard}
          >
            Cancel
          </button>
        )}
        {custom && (
          <button
            className="btn btn-ghost homepage-restore"
            type="button"
            disabled={Boolean(busy)}
            onClick={() => {
              void hero.restore();
            }}
          >
            <RotateCcw size={16} aria-hidden="true" />
            {busy === 'restore' ? 'Restoring…' : 'Restore default photo'}
          </button>
        )}
      </div>
    </form>
  );
}
