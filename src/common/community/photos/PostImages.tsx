import { useState } from 'react';
import { PhotoViewer } from '../../components/PhotoCarousel';
import '../../components/ImagePreview.css';
import './PostPhotos.css';

/**
 * A post's photos: one shown large, or a grid of two to four. Tapping one opens them all full
 * screen at that photo, to swipe through.
 */
export function PostImages({ images, author }: { images?: string[]; author: string }) {
  const [open, setOpen] = useState<number | null>(null);
  if (!images?.length) return null;
  const alt = (index: number) => `Photo ${index + 1} of ${images.length} from ${author}`;
  return (
    <div className={`post-images post-images-${Math.min(images.length, 4)}`}>
      {images.map((src, index) => (
        <button
          key={src}
          className="image-preview-trigger"
          type="button"
          aria-label={`${alt(index)}. Open the full picture`}
          onClick={() => setOpen(index)}
        >
          <img className="post-image" src={src} alt="" loading="lazy" decoding="async" />
        </button>
      ))}
      {open !== null && (
        <PhotoViewer photos={images} start={open} alt={alt} onClose={() => setOpen(null)} />
      )}
    </div>
  );
}
