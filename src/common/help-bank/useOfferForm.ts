import { useState, type FormEvent } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { toast } from 'sonner';
import { usePortalPath } from '../hooks/usePortalPath';
import { useLoad } from '../hooks/useLoad';
import { errorMessage } from '../lib/errors';
import { createOffer, getMyActivity, updateOffer, uploadOfferPhoto } from './api/help-bank';
import type { MyOffer, OfferFields } from './api/types';
import { empty, MAX_PHOTOS } from './offerForm';
import { whatsappDigits } from './contact';

const fieldsOf = (offer: MyOffer): OfferFields => ({
  type: offer.type,
  title: offer.title,
  category: offer.category,
  description: offer.description,
  location: offer.location ?? '',
  roomPrice: offer.roomPrice ?? '',
  roomAvailability: offer.roomAvailability ?? '',
  itemPricePence: offer.itemPricePence,
  photos: offer.photos,
  contactMethod: offer.contactMethod,
  whatsappNumber: offer.whatsappNumber ? `+${offer.whatsappNumber}` : '',
});

/** Sharing a new offer, or (with ?edit=id) changing one of your own. */
export function useOfferForm() {
  const hb = usePortalPath();
  const [params] = useSearchParams();
  const editId = params.get('edit');
  const navigate = useNavigate();
  const activity = useLoad(
    ['help-bank', 'my-activity'],
    getMyActivity,
    'Your offer could not be loaded.',
    { enabled: Boolean(editId) },
  );
  const offer = activity.data?.offers.find((item) => item.id === editId);
  const saved = offer ? fieldsOf(offer) : empty;
  // Changes being made; until there are any, the form shows the saved offer.
  const [edits, setEdits] = useState<OfferFields | null>(null);
  const values = edits ?? saved;
  const setValues = (update: (current: OfferFields) => OfferFields) =>
    setEdits((current) => update(current ?? saved));
  const [uploading, setUploading] = useState(false);
  const [busy, setBusy] = useState(false);
  const [formError, setError] = useState<string | null>(null);
  const room = values.type === 'ROOM';

  const set = <K extends keyof OfferFields>(key: K, value: OfferFields[K]) =>
    setValues((current) => ({ ...current, [key]: value }));

  /** Uploads photos one at a time, up to the limit. */
  async function addPhotos(files: File[]) {
    if (!files.length) return;
    const space = MAX_PHOTOS - values.photos.length;
    if (files.length > space) toast.message(`You can add up to ${MAX_PHOTOS} photos.`);
    setUploading(true);
    try {
      for (const file of files.slice(0, space)) {
        const { url } = await uploadOfferPhoto(file);
        setValues((current) => ({
          ...current,
          photos: [...current.photos, url].slice(0, MAX_PHOTOS),
        }));
      }
    } catch (failure) {
      toast.error(errorMessage(failure, 'A photo could not be uploaded.'));
    } finally {
      setUploading(false);
    }
  }

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (busy || uploading) return;
    if (!values.title.trim() || !values.category || !values.description.trim()) {
      setError('Please add a title, category and description.');
      return;
    }
    if (values.type === 'ITEM' && values.itemPricePence === null) {
      setError('Add a price in pounds, or 0 if it’s free.');
      return;
    }
    if (values.type !== 'ITEM' && !values.roomPrice?.trim()) {
      setError('Add a price, even a rough one, such as “£15–£25 an hour” or “Free”.');
      return;
    }
    if (room && (!values.location?.trim() || !values.roomAvailability?.trim())) {
      setError('Rooms need a general area and when they are available.');
      return;
    }
    if (values.contactMethod === 'WHATSAPP' && !whatsappDigits(values.whatsappNumber)) {
      setError('Add your WhatsApp number with the country code, such as +44 7700 900123.');
      return;
    }
    setBusy(true);
    setError(null);
    const body: OfferFields = {
      ...values,
      location: values.location?.trim() || null,
      roomPrice: values.type === 'ITEM' ? null : values.roomPrice?.trim() || null,
      itemPricePence: values.type === 'ITEM' ? values.itemPricePence : null,
      roomAvailability: room ? values.roomAvailability?.trim() || null : null,
      whatsappNumber:
        values.contactMethod === 'WHATSAPP' ? values.whatsappNumber?.trim() || null : null,
    };
    try {
      if (editId) await updateOffer(editId, body);
      else await createOffer(body);
      toast.success(
        editId
          ? 'Your changes were sent for review.'
          : 'Thank you! Your offer was sent for review.',
      );
      navigate(hb('/help-bank/activity'));
    } catch (failure) {
      setError(errorMessage(failure, 'Your offer could not be saved.'));
    } finally {
      setBusy(false);
    }
  }

  return {
    editId,
    values,
    set,
    room,
    loading: Boolean(editId) && !activity.data && !activity.error,
    error:
      formError ??
      activity.error ??
      (editId && activity.data && !offer ? 'That offer could not be found.' : null),
    uploading,
    busy,
    addPhotos,
    submit,
  };
}

export type OfferFormState = ReturnType<typeof useOfferForm>;
