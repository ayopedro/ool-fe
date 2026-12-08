import { ImagePlus, X } from 'lucide-react';
import { MAX_PHOTOS } from '../offerForm';

type Props = {
  photos: string[];
  uploading: boolean;
  onAdd: (files: File[]) => void;
  onRemove: (photo: string) => void;
};

/** The photos on an offer, with a button to add more. */
export function OfferPhotos({ photos, uploading, onAdd, onRemove }: Props) {
  return (
    <div className="help-photos">
      <p className="help-photos-label">
        Photos <span className="prayer-optional">Up to {MAX_PHOTOS}</span>
      </p>
      <div className="help-photo-grid">
        {photos.map((photo) => (
          <figure key={photo}>
            <img src={photo} alt="" />
            <button type="button" aria-label="Remove photo" onClick={() => onRemove(photo)}>
              <X size={14} />
            </button>
          </figure>
        ))}
        {photos.length < MAX_PHOTOS && (
          <label className="help-photo-add">
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              multiple
              disabled={uploading}
              onChange={(event) => {
                onAdd(Array.from(event.target.files ?? []));
                // Clear it, so choosing the same photo again still adds it.
                event.target.value = '';
              }}
            />
            <ImagePlus size={22} aria-hidden="true" />
            <span>{uploading ? 'Uploading…' : 'Add photos'}</span>
          </label>
        )}
      </div>
      <p className="prayer-hint">
        JPEG, PNG or WebP up to 5 MB. Photos are reviewed with your offer.
      </p>
    </div>
  );
}
