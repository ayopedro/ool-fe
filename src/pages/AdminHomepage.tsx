import { useEffect, useId, useRef, useState, type FormEvent } from 'react';
import { Loading } from '../components/Loading';
import { toast } from 'sonner';
import { ImageUp, RotateCcw } from 'lucide-react';
import { useAuth } from '../auth/useAuth';
import { hasAdminScope } from '../auth/permissions';
import { formErrorMessage, serverFieldMessage } from '../auth/formErrors';
import { useConfirmation } from '../components/Confirmation';
import { AdminPageHeader } from '../components/AdminPageHeader';
import { communityPhoto } from '../data/homeContent';
import {
  getHomepageSettings,
  HERO_ALT_MAX,
  HERO_IMAGE_TYPES,
  heroFileProblem,
  saveHomepageSettings,
  uploadHeroImage,
} from '../content/homepageApi';
import type { HomepageSettings } from '../content/homepageApi';
import './AdminHomepage.css';

export function AdminHomepage() {
  const { user, loading, error } = useAuth();
  const allowed = hasAdminScope(user, 'homepage:manage');
  return (
    <div className="admin-page admin-page-narrow homepage-settings">
      <AdminPageHeader
        eyebrow="CONTENT"
        title="Homepage"
        description="Choose the photo at the top of the public homepage."
      />
      {loading && <Loading>Checking your access…</Loading>}
      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}
      {!loading && !error && user && !allowed && (
        <p>
          An administrator account with the homepage:manage permission is required to change the
          homepage.
        </p>
      )}
      {!loading && !error && user && allowed && <HeroPhotoForm key={user.id} />}
    </div>
  );
}

function HeroPhotoForm() {
  const id = useId();
  const confirm = useConfirmation();
  const [settings, setSettings] = useState<HomepageSettings | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);
  const [alt, setAlt] = useState('');
  const [pending, setPending] = useState<{ file: File; url: string } | null>(null);
  const pendingUrl = useRef<string | null>(null);
  const file = pending?.file ?? null;
  const preview = pending?.url ?? null;
  const [fileError, setFileError] = useState<string | null>(null);
  const [altError, setAltError] = useState<string | null>(null);
  const [busy, setBusy] = useState<'save' | 'restore' | null>(null);
  const [inputKey, setInputKey] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    getHomepageSettings(controller.signal)
      .then((loaded) => {
        if (controller.signal.aborted) return;
        setSettings(loaded);
        setAlt(loaded.heroImageAlt ?? '');
      })
      .catch((failure: unknown) => {
        if (!controller.signal.aborted)
          setLoadError(
            failure instanceof Error ? failure.message : 'Could not load the homepage settings.',
          );
      });
    return () => controller.abort();
  }, [attempt]);

  // Free the local preview of an unsaved photo when the page closes.
  useEffect(
    () => () => {
      if (pendingUrl.current) URL.revokeObjectURL(pendingUrl.current);
    },
    [],
  );

  function setFile(next: File | null) {
    if (pendingUrl.current) URL.revokeObjectURL(pendingUrl.current);
    pendingUrl.current = next ? URL.createObjectURL(next) : null;
    setPending(next && pendingUrl.current ? { file: next, url: pendingUrl.current } : null);
  }

  if (loadError)
    return (
      <div role="alert">
        <p>{loadError}</p>
        <button
          className="btn"
          type="button"
          onClick={() => {
            setLoadError(null);
            setAttempt((n) => n + 1);
          }}
        >
          Try again
        </button>
      </div>
    );
  if (!settings) return <Loading>Loading homepage settings…</Loading>;

  const custom = settings.heroImageUrl;
  const altChanged = Boolean(custom) && alt.trim() !== (settings.heroImageAlt ?? '');
  const dirty = Boolean(file) || altChanged;
  const status = file ? 'New photo, not saved yet' : custom ? 'Current photo' : 'Default photo';
  const shown = preview ?? custom ?? communityPhoto;
  const shownAlt = file
    ? alt.trim()
    : custom
      ? (settings.heroImageAlt ?? '')
      : 'The Oasis of Life church family gathered together';

  function choose(selected: File | undefined) {
    setFileError(null);
    if (!selected) return;
    const problem = heroFileProblem(selected);
    if (problem) {
      setFileError(problem);
      setInputKey((n) => n + 1);
      return;
    }
    setFile(selected);
    if (!custom) setAlt('');
  }

  function discard() {
    setFile(null);
    setFileError(null);
    setAltError(null);
    setAlt(settings?.heroImageAlt ?? '');
    setInputKey((n) => n + 1);
  }

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy || !dirty) return;
    const heroImageAlt = alt.trim();
    if (!heroImageAlt) {
      setAltError('Describe the photo for people who can’t see it.');
      return;
    }
    setAltError(null);
    setBusy('save');
    try {
      const heroImageUrl = file ? await uploadHeroImage(file) : custom;
      const saved = await saveHomepageSettings({ heroImageUrl, heroImageAlt });
      setSettings(saved);
      setAlt(saved.heroImageAlt ?? '');
      setFile(null);
      setInputKey((n) => n + 1);
      toast.success(file ? 'Homepage photo updated.' : 'Description updated.');
    } catch (failure) {
      const fieldMessage = serverFieldMessage(failure, 'heroImageAlt');
      if (fieldMessage) setAltError(fieldMessage);
      toast.error(
        formErrorMessage(failure, 'Could not save the homepage photo.', ['heroImageAlt']),
      );
    } finally {
      setBusy(null);
    }
  }

  async function restore() {
    if (
      busy ||
      !(await confirm({
        message: 'Replace the homepage photo with the default church family photo?',
        confirmLabel: 'Restore default photo',
      }))
    )
      return;
    setBusy('restore');
    try {
      const saved = await saveHomepageSettings({
        heroImageUrl: null,
        heroImageAlt: null,
      });
      setSettings(saved);
      setAlt('');
      setFile(null);
      setInputKey((n) => n + 1);
      toast.success('Default homepage photo restored.');
    } catch (failure) {
      toast.error(
        failure instanceof Error ? failure.message : 'Could not restore the default photo.',
      );
    } finally {
      setBusy(null);
    }
  }

  return (
    <form
      className="homepage-form"
      onSubmit={(event) => {
        void save(event);
      }}
      noValidate
    >
      <section className="homepage-preview" aria-labelledby={`${id}-preview`}>
        <div className="homepage-preview-heading">
          <h2 id={`${id}-preview`}>Hero photo</h2>
          <span className={`homepage-status${file ? ' pending' : ''}`}>{status}</span>
        </div>
        <div className="homepage-frames">
          <figure className="homepage-frame wide">
            <img src={shown} alt={shownAlt} />
            <figcaption>Computer</figcaption>
          </figure>
          <figure className="homepage-frame tall">
            <img src={shown} alt="" />
            <figcaption>Phone</figcaption>
          </figure>
        </div>
        <p className="homepage-hint">
          The previews are cropped the way the homepage crops the photo. Wide landscape photos work
          best. Keep faces and the main subject near the middle, slightly above centre: computers
          trim the top and bottom, and phones trim the sides. The homepage darkens the photo and
          puts its welcome text on top, as shown here.
        </p>
      </section>

      <div className="homepage-fields">
        <label className="homepage-upload">
          <span className="btn btn-ghost btn-small">
            <ImageUp size={16} aria-hidden="true" />
            {file || custom ? 'Choose a different photo' : 'Upload a photo'}
          </span>
          <input
            key={inputKey}
            className="sr-only"
            type="file"
            accept={HERO_IMAGE_TYPES.join(',')}
            disabled={Boolean(busy)}
            aria-describedby={`${id}-file-hint${fileError ? ` ${id}-file-error` : ''}`}
            onChange={(event) => choose(event.target.files?.[0])}
          />
        </label>
        <p id={`${id}-file-hint`} className="homepage-hint">
          JPEG, PNG or WebP, up to 5 MB.{file ? ` Selected: ${file.name}` : ''}
        </p>
        {fileError && (
          <p id={`${id}-file-error`} className="error" role="alert">
            {fileError}
          </p>
        )}

        {(file || custom) && (
          <label>
            Photo description
            <input
              type="text"
              maxLength={HERO_ALT_MAX}
              value={alt}
              disabled={Boolean(busy)}
              aria-invalid={Boolean(altError)}
              aria-describedby={`${id}-alt-hint${altError ? ` ${id}-alt-error` : ''}`}
              onChange={(event) => {
                setAlt(event.target.value);
                setAltError(null);
              }}
              placeholder="e.g. Members singing together at the Sunday service"
            />
            <span id={`${id}-alt-hint`} className="homepage-hint">
              Read aloud by screen readers. Say what the photo shows in a short sentence.
            </span>
            {altError && (
              <span id={`${id}-alt-error`} className="error" role="alert">
                {altError}
              </span>
            )}
          </label>
        )}
      </div>

      <div className="homepage-actions">
        {(file || custom) && (
          <button className="btn" type="submit" disabled={Boolean(busy) || !dirty}>
            {busy === 'save'
              ? file
                ? 'Uploading…'
                : 'Saving…'
              : file
                ? 'Save photo'
                : 'Save description'}
          </button>
        )}
        {dirty && (
          <button
            className="btn btn-ghost"
            type="button"
            disabled={Boolean(busy)}
            onClick={discard}
          >
            Cancel
          </button>
        )}
        {custom && (
          <button
            className="btn btn-ghost homepage-restore"
            type="button"
            disabled={Boolean(busy)}
            onClick={() => {
              void restore();
            }}
          >
            <RotateCcw size={16} aria-hidden="true" />
            {busy === 'restore' ? 'Restoring…' : 'Restore default photo'}
          </button>
        )}
      </div>
    </form>
  );
}
