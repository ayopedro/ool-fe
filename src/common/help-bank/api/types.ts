export type OfferType = 'ITEM' | 'SERVICE' | 'ROOM';

export type OfferStatus = 'PENDING' | 'APPROVED' | 'CHANGES_REQUESTED' | 'DECLINED' | 'CLOSED';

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
};

export type Offer = OfferFields & {
  id: string;
  createdAt: string;
  sharedBy: string | null;
  interestCount: number;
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
  interests: {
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
    createdAt: string;
  }[];
};

export type ReviewOffer = OfferFields & {
  id: string;
  status: OfferStatus;
  reviewNote: string | null;
  createdAt: string;
  ownerName: string | null;
  ownerEmail: string;
  interestCount: number;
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
