import type { OfferType, Offer } from '../api/types';
import { type LucideIcon, Package, Hammer, BedDouble } from 'lucide-react';
import { createElement } from 'react';
import { ImagePreview } from '../../components/ImagePreview';

const typeIcons: Record<OfferType, LucideIcon> = {
  ITEM: Package,
  SERVICE: Hammer,
  ROOM: BedDouble,
};

/**
 * An offer's photos, always shown whole, or an icon for its type when it has none. In the open
 * offer (`full`) each photo also opens full screen when tapped.
 */
export function OfferCover({
  offer,
  full = false,
}: {
  offer: Pick<Offer, 'type' | 'photos' | 'title'>;
  full?: boolean;
}) {
  if (offer.photos.length)
    return (
      <div className={`help-offer-photos${full ? ' is-full' : ''}`}>
        {offer.photos.map((photo, index) =>
          full ? (
            <ImagePreview
              key={photo}
              src={photo}
              alt={`Photo ${index + 1} of ${offer.photos.length}: ${offer.title}`}
            />
          ) : (
            <img key={photo} src={photo} alt={index === 0 ? offer.title : ''} loading="lazy" />
          ),
        )}
        {offer.photos.length > 1 && (
          <span className="help-offer-photo-count">{offer.photos.length} photos</span>
        )}
      </div>
    );
  return (
    <div
      className={`help-offer-cover help-offer-cover-${offer.type.toLowerCase()}`}
      aria-hidden="true"
    >
      <span>{createElement(typeIcons[offer.type], { size: 24 })}</span>
    </div>
  );
}
