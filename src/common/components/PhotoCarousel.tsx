import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { useScrollLock } from '../hooks/useScrollLock';
import './PhotoCarousel.css';

type Alt = (index: number) => string;

/**
 * Photos side by side, one at a time: swipe, or use the arrows on a larger screen. Each photo
 * shows whole. With `onOpen`, tapping a photo opens it (see PhotoViewer).
 */
export function PhotoCarousel({
  photos,
  alt,
  onOpen,
  start = 0,
  viewer = false,
}: {
  photos: string[];
  alt: Alt;
  onOpen?: (index: number) => void;
  /** The photo to show first. */
  start?: number;
  /** Full screen, in PhotoViewer. */
  viewer?: boolean;
}) {
  const track = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(start);
  const count = photos.length;

  // Open on the chosen photo, without scrolling there visibly.
  useLayoutEffect(() => {
    const element = track.current;
    if (element && start) element.scrollLeft = start * element.clientWidth;
  }, [start]);

  const onScroll = () => {
    const element = track.current;
    if (!element || !element.clientWidth) return;
    setIndex(Math.round(element.scrollLeft / element.clientWidth));
  };

  const go = useCallback(
    (to: number) => {
      const element = track.current;
      if (!element) return;
      const next = Math.max(0, Math.min(count - 1, to));
      element.scrollTo({ left: next * element.clientWidth, behavior: 'smooth' });
    },
    [count],
  );

  // In the viewer, the arrow keys move between photos.
  useEffect(() => {
    if (!viewer) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'ArrowRight') go(index + 1);
      else if (event.key === 'ArrowLeft') go(index - 1);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [viewer, go, index]);

  return (
    <div className={`photo-carousel${viewer ? ' is-viewer' : ''}`}>
      <div className="photo-carousel-track" ref={track} onScroll={onScroll}>
        {photos.map((src, i) => (
          <div className="photo-carousel-slide" key={src}>
            {onOpen ? (
              <button
                type="button"
                className="photo-carousel-open"
                aria-label={`${alt(i)}. Open the full picture`}
                onClick={() => onOpen(i)}
              >
                <img src={src} alt="" loading="lazy" decoding="async" />
              </button>
            ) : (
              <img src={src} alt={alt(i)} loading={viewer ? 'eager' : 'lazy'} decoding="async" />
            )}
          </div>
        ))}
      </div>
      {count > 1 && (
        <>
          <span className="photo-carousel-count" aria-live="polite">
            {index + 1} of {count}
          </span>
          <button
            type="button"
            className="photo-carousel-arrow is-prev"
            aria-label="Previous photo"
            disabled={index === 0}
            onClick={() => go(index - 1)}
          >
            <ChevronLeft size={24} aria-hidden="true" />
          </button>
          <button
            type="button"
            className="photo-carousel-arrow is-next"
            aria-label="Next photo"
            disabled={index === count - 1}
            onClick={() => go(index + 1)}
          >
            <ChevronRight size={24} aria-hidden="true" />
          </button>
        </>
      )}
    </div>
  );
}

/**
 * All the photos full screen, starting at `start`: swipe, the arrows or the arrow keys move
 * between them. Escape or the close button closes it, and only it, not a dialog behind.
 */
export function PhotoViewer({
  photos,
  start,
  alt,
  onClose,
}: {
  photos: string[];
  start: number;
  alt: Alt;
  onClose: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  useScrollLock(true);
  useEffect(() => {
    const element = dialog.current;
    if (element && !element.open) element.showModal();
  }, []);
  return (
    <dialog
      ref={dialog}
      className="photo-viewer"
      aria-label="Photos"
      onClose={onClose}
      onCancel={(event) => event.stopPropagation()}
      // Inside a clickable card, a click here must not reach the card.
      onClick={(event) => event.stopPropagation()}
    >
      <PhotoCarousel photos={photos} alt={alt} start={start} viewer />
      <button
        className="photo-viewer-close"
        type="button"
        aria-label="Close photos"
        onClick={() => dialog.current?.close()}
      >
        <X size={24} aria-hidden="true" />
      </button>
    </dialog>
  );
}

/** A carousel whose photos open in the full-screen viewer. */
export function PhotoGallery({ photos, alt }: { photos: string[]; alt: Alt }) {
  const [open, setOpen] = useState<number | null>(null);
  return (
    <>
      <PhotoCarousel photos={photos} alt={alt} onOpen={setOpen} />
      {open !== null && (
        <PhotoViewer photos={photos} start={open} alt={alt} onClose={() => setOpen(null)} />
      )}
    </>
  );
}
