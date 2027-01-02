import { useEffect, useRef, useState } from 'react';
import { X } from 'lucide-react';
import { useScrollLock } from '../hooks/useScrollLock';
import './ImagePreview.css';

/**
 * A picture cropped to fit its place, which opens whole when clicked.
 * Escape, the close button or a click outside the picture closes it.
 */
export function ImagePreview({
  src,
  alt,
  className,
}: {
  src: string;
  alt: string;
  className?: string;
}) {
  const [open, setOpen] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  useScrollLock(open);

  useEffect(() => {
    const element = dialog.current;
    if (open && element && !element.open) element.showModal();
  }, [open]);

  return (
    <>
      <button
        className="image-preview-trigger"
        type="button"
        aria-label={alt ? `${alt}. Open the full picture` : 'Open the full picture'}
        onClick={() => setOpen(true)}
      >
        <img className={className} src={src} alt="" loading="lazy" decoding="async" />
      </button>
      {open && (
        <dialog
          ref={dialog}
          className="image-preview"
          aria-label={alt || 'Picture'}
          onClose={() => setOpen(false)}
          // Escape closes only the picture, not a dialog it was opened from.
          onCancel={(event) => event.stopPropagation()}
          onClick={(event) => {
            // Inside a clickable card, a click here must not open the card too.
            event.stopPropagation();
            if (event.target === event.currentTarget) dialog.current?.close();
          }}
        >
          <img src={src} alt={alt} />
          <button
            className="image-preview-close"
            type="button"
            aria-label="Close picture"
            onClick={() => dialog.current?.close()}
          >
            <X size={24} aria-hidden="true" />
          </button>
        </dialog>
      )}
    </>
  );
}
