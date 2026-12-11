import { useEffect, useRef, useState, type FormEvent } from 'react';
import { toast } from 'sonner';
import { useConfirmation } from '../../common/components/useConfirmation';
import { serverFieldMessage, formErrorMessage } from '../../common/auth/formErrors';
import { errorMessage } from '../../common/lib/errors';
import { communityPhoto } from '../../common/data/homeContent';
import {
  type HomepageSettings,
  getHomepageSettings,
  heroFileProblem,
  uploadHeroImage,
  saveHomepageSettings,
} from '../../common/content/homepageApi';

/** The homepage hero photo: what's saved, a new photo being tried, and saving or restoring. */
export function useHeroPhoto() {
  const confirm = useConfirmation();
  const [settings, setSettings] = useState<HomepageSettings | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);
  const [alt, setAlt] = useState('');
  const [pending, setPending] = useState<{ file: File; url: string } | null>(null);
  const pendingUrl = useRef<string | null>(null);
  const file = pending?.file ?? null;
  const [fileError, setFileError] = useState<string | null>(null);
  const [altError, setAltError] = useState<string | null>(null);
  const [busy, setBusy] = useState<'save' | 'restore' | null>(null);
  // Changing it clears the file input.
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
          setLoadError(errorMessage(failure, 'Could not load the homepage settings.'));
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

  const custom = settings?.heroImageUrl ?? null;
  const dirty = Boolean(file) || (Boolean(custom) && alt.trim() !== (settings?.heroImageAlt ?? ''));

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

  function saved(next: HomepageSettings) {
    setSettings(next);
    setAlt(next.heroImageAlt ?? '');
    setFile(null);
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
      saved(await saveHomepageSettings({ heroImageUrl, heroImageAlt }));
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
      saved(await saveHomepageSettings({ heroImageUrl: null, heroImageAlt: null }));
      toast.success('Default homepage photo restored.');
    } catch (failure) {
      toast.error(errorMessage(failure, 'Could not restore the default photo.'));
    } finally {
      setBusy(null);
    }
  }

  return {
    settings,
    loadError,
    retry: () => {
      setLoadError(null);
      setAttempt((n) => n + 1);
    },
    file,
    custom,
    dirty,
    shown: pending?.url ?? custom ?? communityPhoto,
    shownAlt: file
      ? alt.trim()
      : custom
        ? (settings?.heroImageAlt ?? '')
        : 'The Oasis of Life church family gathered together',
    alt,
    setAlt: (value: string) => {
      setAlt(value);
      setAltError(null);
    },
    fileError,
    altError,
    busy,
    inputKey,
    choose,
    discard,
    save,
    restore,
  };
}

export type HeroPhotoState = ReturnType<typeof useHeroPhoto>;
