import { useEffect, useRef, useState } from 'react';
import { authenticatedRequest } from '../../auth/session';
import { errorMessage } from '../../lib/errors';

/** The most photos one wall post can carry; the API refuses more. */
export const MAX_POST_PHOTOS = 4;
const MAX_BYTES = 5 * 1024 * 1024;
const TYPES = ['image/jpeg', 'image/png', 'image/webp'];

export function uploadPostPhoto(file: File) {
  const body = new FormData();
  body.append('file', file);
  return authenticatedRequest<{ url: string }>('uploads/post-images', 'POST', body);
}

export type PickedPhoto = {
  key: string;
  /** A local preview while it uploads. */
  preview: string;
  url: string | null;
  error: string | null;
};

/** Why a file can't be added, or null if it can. */
export function photoProblem(file: { type: string; size: number }) {
  if (!TYPES.includes(file.type)) return 'Choose a JPEG, PNG or WebP photo.';
  if (file.size > MAX_BYTES) return 'Photos can be up to 5 MB.';
  return null;
}

/**
 * Photos picked for a post. Each uploads as soon as it is picked, so the post itself sends only
 * their addresses.
 */
export function usePostPhotos() {
  const [photos, setPhotos] = useState<PickedPhoto[]>([]);
  const [notice, setNotice] = useState<string | null>(null);
  const previews = useRef(new Set<string>());

  useEffect(() => {
    const urls = previews.current;
    return () => urls.forEach((url) => URL.revokeObjectURL(url));
  }, []);

  function release(preview: string) {
    URL.revokeObjectURL(preview);
    previews.current.delete(preview);
  }

  function add(files: FileList | File[]) {
    setNotice(null);
    const room = MAX_POST_PHOTOS - photos.length;
    const chosen = [...files];
    if (chosen.length > room) setNotice(`A post can have up to ${MAX_POST_PHOTOS} photos.`);
    for (const file of chosen.slice(0, Math.max(room, 0))) {
      const problem = photoProblem(file);
      if (problem) {
        setNotice(problem);
        continue;
      }
      const key = crypto.randomUUID();
      const preview = URL.createObjectURL(file);
      previews.current.add(preview);
      setPhotos((current) => [...current, { key, preview, url: null, error: null }]);
      uploadPostPhoto(file).then(
        ({ url }) =>
          setPhotos((current) =>
            current.map((photo) => (photo.key === key ? { ...photo, url } : photo)),
          ),
        (failure: unknown) =>
          setPhotos((current) =>
            current.map((photo) =>
              photo.key === key
                ? { ...photo, error: errorMessage(failure, 'This photo could not be uploaded.') }
                : photo,
            ),
          ),
      );
    }
  }

  function remove(key: string) {
    setPhotos((current) => {
      const photo = current.find((item) => item.key === key);
      if (photo) release(photo.preview);
      return current.filter((item) => item.key !== key);
    });
    setNotice(null);
  }

  function clear() {
    photos.forEach((photo) => release(photo.preview));
    setPhotos([]);
    setNotice(null);
  }

  const uploading = photos.some((photo) => !photo.url && !photo.error);
  const failed = photos.some((photo) => photo.error);
  return {
    photos,
    notice,
    add,
    remove,
    clear,
    uploading,
    failed,
    /** Ready to send: every photo uploaded. */
    ready: !uploading && !failed,
    urls: photos.flatMap((photo) => (photo.url ? [photo.url] : [])),
    full: photos.length >= MAX_POST_PHOTOS,
  };
}

export type PostPhotos = ReturnType<typeof usePostPhotos>;
