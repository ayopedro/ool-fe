import { usePortalPath } from '../../hooks/usePortalPath';
import { useSearchParams, useNavigate, Link } from 'react-router-dom';
import { useRef, useState, type FormEvent, createElement } from 'react';
import { useLoad } from '../../hooks/useLoad';
import { getMyActivity, uploadOfferPhoto, updateOffer, createOffer } from '../api/help-bank';
import type { OfferFields } from '../api/types';
import { empty, MAX_PHOTOS, types } from '../offerForm';
import { toast } from 'sonner';
import { errorMessage } from '../../lib/errors';
import { FormShell } from '../components/FormShell';
import { Loading } from '../../components/Loading';
import { offerCategories } from '../labels';
import { X, ImagePlus } from 'lucide-react';
import './HelpBank.css';

export function HelpBankOfferForm() {
  const hb = usePortalPath();
  const [params] = useSearchParams();
  const editId = params.get('edit');
  const navigate = useNavigate();
  const fileInput = useRef<HTMLInputElement>(null);
  const activity = useLoad(
    ['help-bank', 'my-activity'],
    getMyActivity,
    'Your offer could not be loaded.',
    { enabled: Boolean(editId) },
  );
  const offer = activity.data?.offers.find((item) => item.id === editId);
  const saved: OfferFields = offer
    ? {
        type: offer.type,
        title: offer.title,
        category: offer.category,
        description: offer.description,
        location: offer.location ?? '',
        roomPrice: offer.roomPrice ?? '',
        roomAvailability: offer.roomAvailability ?? '',
        photos: offer.photos,
      }
    : empty;
  // Changes being made; until there are any, the form shows the saved offer.
  const [edits, setEdits] = useState<OfferFields | null>(null);
  const values = edits ?? saved;
  const setValues = (update: (current: OfferFields) => OfferFields) =>
    setEdits((current) => update(current ?? saved));
  const loadingOffer = Boolean(editId) && !activity.data && !activity.error;
  const [uploading, setUploading] = useState(false);
  const [busy, setBusy] = useState(false);
  const [formError, setError] = useState<string | null>(null);
  const error =
    formError ??
    activity.error ??
    (editId && activity.data && !offer ? 'That offer could not be found.' : null);

  const set = <K extends keyof OfferFields>(key: K, value: OfferFields[K]) =>
    setValues((current) => ({ ...current, [key]: value }));
  const room = values.type === 'ROOM';

  async function addPhotos(files: FileList | null) {
    if (!files?.length) return;
    const space = MAX_PHOTOS - values.photos.length;
    const chosen = Array.from(files).slice(0, space);
    if (files.length > space) toast.message(`You can add up to ${MAX_PHOTOS} photos.`);
    setUploading(true);
    try {
      for (const file of chosen) {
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
      if (fileInput.current) fileInput.current.value = '';
    }
  }

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (busy || uploading) return;
    if (!values.title.trim() || !values.category || !values.description.trim()) {
      setError('Please add a title, category and description.');
      return;
    }
    if (
      room &&
      (!values.location?.trim() || !values.roomPrice?.trim() || !values.roomAvailability?.trim())
    ) {
      setError('Rooms need a general area, a price and when they are available.');
      return;
    }
    setBusy(true);
    setError(null);
    const body: OfferFields = {
      ...values,
      location: values.location?.trim() || null,
      roomPrice: room ? values.roomPrice?.trim() || null : null,
      roomAvailability: room ? values.roomAvailability?.trim() || null : null,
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

  return (
    <FormShell
      title={editId ? 'Edit your offer' : 'Share an offer'}
      intro="Every offer is checked by the Help Bank team before it appears. You’ll be told if anything needs changing."
    >
      {loadingOffer ? (
        <Loading>Loading your offer…</Loading>
      ) : (
        <form
          className="help-form"
          onSubmit={(event) => {
            void submit(event);
          }}
          noValidate
        >
          <fieldset className="help-type-picker">
            <legend>What are you offering?</legend>
            {types.map((option) => (
              <label key={option.value} className="help-type-option">
                <input
                  type="radio"
                  name="offer-type"
                  value={option.value}
                  checked={values.type === option.value}
                  onChange={() => set('type', option.value)}
                />
                <span aria-hidden="true">{createElement(option.icon, { size: 22 })}</span>
                <strong>{option.label}</strong>
                <small>{option.hint}</small>
              </label>
            ))}
          </fieldset>
          <div className="help-form-grid">
            <label>
              Title
              <input
                value={values.title}
                onChange={(event) => set('title', event.target.value)}
                maxLength={120}
                required
                placeholder={
                  room
                    ? 'e.g. Double room near the city centre'
                    : values.type === 'SERVICE'
                      ? 'e.g. Help with moving boxes'
                      : 'e.g. Dining table and four chairs'
                }
              />
            </label>
            <label>
              Category
              <select
                value={values.category}
                onChange={(event) => set('category', event.target.value)}
                required
              >
                <option value="">Choose a category</option>
                {offerCategories.map((category) => (
                  <option key={category}>{category}</option>
                ))}
              </select>
            </label>
          </div>
          <label>
            Description
            <textarea
              value={values.description}
              onChange={(event) => set('description', event.target.value)}
              rows={5}
              maxLength={2000}
              required
              placeholder="Condition, size, when you’re available, anything helpful to know…"
            />
          </label>
          <label>
            <span>
              General area{' '}
              <span className="prayer-optional">
                {room ? 'Required for accommodation' : 'Optional'}
              </span>
            </span>
            <input
              value={values.location ?? ''}
              onChange={(event) => set('location', event.target.value)}
              maxLength={120}
              placeholder="e.g. Portswood, Southampton"
            />
            <span className="prayer-hint">
              Never your full address. You can share that privately later.
            </span>
          </label>
          {room && (
            <div className="help-form-grid">
              <label>
                Price
                <input
                  value={values.roomPrice ?? ''}
                  onChange={(event) => set('roomPrice', event.target.value)}
                  maxLength={60}
                  placeholder="e.g. £450 per month, bills included"
                />
              </label>
              <label>
                Availability
                <input
                  value={values.roomAvailability ?? ''}
                  onChange={(event) => set('roomAvailability', event.target.value)}
                  maxLength={120}
                  placeholder="e.g. From 1 January"
                />
              </label>
            </div>
          )}
          <div className="help-photos">
            <p className="help-photos-label">
              Photos <span className="prayer-optional">Up to {MAX_PHOTOS}</span>
            </p>
            <div className="help-photo-grid">
              {values.photos.map((photo) => (
                <figure key={photo}>
                  <img src={photo} alt="" />
                  <button
                    type="button"
                    aria-label="Remove photo"
                    onClick={() =>
                      set(
                        'photos',
                        values.photos.filter((item) => item !== photo),
                      )
                    }
                  >
                    <X size={14} />
                  </button>
                </figure>
              ))}
              {values.photos.length < MAX_PHOTOS && (
                <label className="help-photo-add">
                  <input
                    ref={fileInput}
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    multiple
                    disabled={uploading}
                    onChange={(event) => {
                      void addPhotos(event.target.files);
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
          {error && (
            <p className="error" role="alert">
              {error}
            </p>
          )}
          <div className="help-form-actions">
            <button className="btn" type="submit" disabled={busy || uploading}>
              {busy ? 'Sending…' : editId ? 'Send changes for review' : 'Send for review'}
            </button>
            <Link className="btn btn-ghost" to={hb(editId ? '/help-bank/activity' : '/help-bank')}>
              Cancel
            </Link>
          </div>
        </form>
      )}
    </FormShell>
  );
}
