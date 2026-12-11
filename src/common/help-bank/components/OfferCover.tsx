import type { OfferType, Offer } from '../api/types';
import { type LucideIcon, Package, Hammer, BedDouble } from 'lucide-react';
import { createElement } from 'react';

const typeIcons: Record<OfferType, LucideIcon> = {
  ITEM: Package,
  SERVICE: Hammer,
  ROOM: BedDouble,
};

export function OfferCover({ offer }: { offer: Pick<Offer, 'type' | 'photos' | 'title'> }) {
  if (offer.photos.length)
    return (
      <div className="help-offer-photos">
        {offer.photos.map((photo, index) => (
          <img key={photo} src={photo} alt={index === 0 ? offer.title : ''} loading="lazy" />
        ))}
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
      <span>{createElement(typeIcons[offer.type], { size: 30, strokeWidth: 1.6 })}</span>
    </div>
  );
}
