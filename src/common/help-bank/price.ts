import type { OfferFields } from './api/types';

/** Pence as pounds: £12.50, or £12 when whole. */
export function pounds(pence: number) {
  return `£${(pence / 100).toFixed(pence % 100 ? 2 : 0)}`;
}

/**
 * What an offer costs, as shown: "Free" or an amount for items, the owner's words for services
 * and rooms. Null only for offers shared before prices were asked for.
 */
export function priceLabel(offer: Pick<OfferFields, 'type' | 'itemPricePence' | 'roomPrice'>) {
  if (offer.type === 'ITEM') {
    if (offer.itemPricePence === null || offer.itemPricePence === undefined) return null;
    return offer.itemPricePence === 0 ? 'Free' : pounds(offer.itemPricePence);
  }
  return offer.roomPrice?.trim() || null;
}

/** Reads a typed price in pounds ("12", "12.5", "£12.50") as pence, or null if it isn't one. */
export function parsePounds(text: string) {
  const match = /^£?\s*(\d{1,5})(?:\.(\d{1,2}))?$/.exec(text.trim());
  if (!match) return null;
  return Number(match[1]) * 100 + Number((match[2] ?? '').padEnd(2, '0'));
}
