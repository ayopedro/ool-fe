import type { OfferType, OfferFields } from './api/types';
import { Package, Hammer, BedDouble } from 'lucide-react';

export const MAX_PHOTOS = 4;

export const types: { value: OfferType; label: string; hint: string; icon: typeof Package }[] = [
  {
    value: 'ITEM',
    label: 'An item',
    hint: 'Furniture, clothes, books, kitchenware…',
    icon: Package,
  },
  {
    value: 'SERVICE',
    label: 'A service',
    hint: 'A lift, DIY, tutoring, babysitting…',
    icon: Hammer,
  },
  { value: 'ROOM', label: 'A room', hint: 'A room to rent or a place to stay', icon: BedDouble },
];

export const empty: OfferFields = {
  type: 'ITEM',
  title: '',
  category: '',
  description: '',
  location: '',
  roomPrice: '',
  roomAvailability: '',
  itemPricePence: null,
  photos: [],
  contactMethod: 'EMAIL',
  whatsappNumber: '',
};
