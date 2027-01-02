import type { OfferContact } from '../contact';

export type OfferType = 'ITEM' | 'SERVICE' | 'ROOM';

export type OfferStatus =
  | 'PENDING'
  | 'APPROVED'
  | 'CHANGES_REQUESTED'
  | 'DECLINED'
  | 'CLOSED'
  /** An item or room that has gone to someone. */
  | 'TAKEN';

export type RequestStatus = 'OPEN' | 'IN_PROGRESS' | 'RESOLVED';

export type OfferFields = {
  type: OfferType;
  title: string;
  category: string;
  description: string;
  location: string | null;
  /** Services and rooms: the price in words, as it can vary ("£15–£25 an hour"). */
  roomPrice: string | null;
  roomAvailability: string | null;
  /** Items: the price in pence, 0 for free. */
  itemPricePence: number | null;
  photos: string[];
  /** How interested people get in touch: the account email, or WhatsApp. */
  contactMethod: 'EMAIL' | 'WHATSAPP';
  /** WhatsApp only: the number with its country code. */
  whatsappNumber: string | null;
};

export type Offer = OfferFields & {
  id: string;
  createdAt: string;
  sharedBy: string | null;
  /** How to get in touch: only once you've shown interest (or it's yours). */
  contact: OfferContact | null;
  interestCount: number;
  /** Services: how many people it has helped (never who). */
  helpedCount?: number;
  isMine: boolean;
  interested: boolean;
};

export type OfferPage = {
  items: Offer[];
  nextOffset: number | null;
  canModerate: boolean;
};

export type MyOffer = OfferFields & {
  id: string;
  status: OfferStatus;
  reviewNote: string | null;
  createdAt: string;
  /** Who it went to: private to the owner, the recipient and the Help Bank team. */
  handovers: Handover[];
  interests: {
    userId: string;
    name: string | null;
    email: string;
    message: string | null;
    createdAt: string;
  }[];
};

export type MyActivity = {
  offers: MyOffer[];
  requests: {
    id: string;
    title: string;
    details: string;
    status: RequestStatus;
    createdAt: string;
  }[];
  interests: {
    id: string;
    title: string;
    type: OfferType;
    status: OfferStatus;
    sharedBy: string | null;
    /** How to get in touch, while it's up or once it went to them. */
    contact: OfferContact | null;
    /** It went to them (or, for a service, helped them). */
    receivedByMe: boolean;
    createdAt: string;
  }[];
};

/** Someone an offer went to; a null name is someone outside the Help Bank. */
export type Handover = { id: string; name: string | null; createdAt: string };

export type HelpBankTerms = { accepted: boolean; acceptedAt: string | null; updatedAt: string };

export type ReviewOffer = OfferFields & {
  id: string;
  status: OfferStatus;
  reviewNote: string | null;
  createdAt: string;
  ownerName: string | null;
  ownerEmail: string;
  interestCount: number;
  handovers: Omit<Handover, 'id'>[];
};

export type ReviewRequest = {
  id: string;
  title: string;
  details: string;
  status: RequestStatus;
  createdAt: string;
  requesterName: string | null;
  requesterEmail: string;
  requesterPhone: string | null;
};

/** Public, but sends the session when there is one so the response can mark the viewer's interests. */
export type OfferCategory = { name: string; count: number };
