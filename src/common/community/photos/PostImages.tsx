import { ImagePreview } from '../../components/ImagePreview';
import './PostPhotos.css';

/** A post's photos: one shown large, or a grid of two to four. Each opens whole when clicked. */
export function PostImages({ images, author }: { images?: string[]; author: string }) {
  if (!images?.length) return null;
  return (
    <div className={`post-images post-images-${Math.min(images.length, 4)}`}>
      {images.map((src, index) => (
        <ImagePreview
          key={src}
          src={src}
          alt={`Photo ${index + 1} of ${images.length} from ${author}`}
          className="post-image"
        />
      ))}
    </div>
  );
}
