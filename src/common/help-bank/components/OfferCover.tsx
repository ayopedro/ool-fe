import type { OfferType, Offer } from '../api/types';
import { type LucideIcon, Package, Hammer, BedDouble } from 'lucide-react';
import { createElement } from 'react';
import { PhotoCarousel, PhotoGallery } from '../../components/PhotoCarousel';

const typeIcons: Record<OfferType, LucideIcon> = {
  ITEM: Package,
  SERVICE: Hammer,
  ROOM: BedDouble,
};

/**
 * An offer's photos, one at a time and always whole, or an icon for its type when it has none.
 * In the open offer (`full`) a photo opens full screen when tapped, where all of them can be
 * swiped through.
 */
export function OfferCover({
  offer,
  full = false,
}: {
  offer: Pick<Offer, 'type' | 'photos' | 'title'>;
  full?: boolean;
}) {
  if (offer.photos.length) {
    const alt = (index: number) =>
      offer.photos.length > 1
        ? `Photo ${index + 1} of ${offer.photos.length}: ${offer.title}`
        : offer.title;
    return full ? (
      <PhotoGallery photos={offer.photos} alt={alt} />
    ) : (
      <PhotoCarousel photos={offer.photos} alt={alt} />
    );
  }
  return (
    <div
      className={`help-offer-cover help-offer-cover-${offer.type.toLowerCase()}`}
      aria-hidden="true"
    >
      <span>{createElement(typeIcons[offer.type], { size: 24 })}</span>
    </div>
  );
}
