import { z } from 'zod';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { applyServerErrors } from '../../auth/formErrors';
import { FormError } from '../../components/FormError';
import { PhotoButton, PickedPhotos } from '../../community/photos/PhotoPicker';
import type { PostPhotos } from '../../community/photos/postPhotos';

const postSchema = z.object({ content: z.string().trim() });

export type PostValues = z.infer<typeof postSchema>;

export function PostComposer({
  id,
  draft,
  onDraftChange,
  onShare,
  busy,
  reply = false,
  photos,
}: {
  id: string;
  draft: string;
  onDraftChange: (value: string) => void;
  onShare: (content: string, images: string[]) => Promise<void>;
  busy: boolean;
  reply?: boolean;
  /** Photos for the post, where a post can have them. */
  photos?: PostPhotos;
}) {
  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors },
  } = useForm<PostValues>({ resolver: zodResolver(postSchema), defaultValues: { content: draft } });
  const images = photos?.urls ?? [];
  const empty = !draft.trim() && !photos?.photos.length;
  async function submit({ content }: PostValues) {
    if (!content && !images.length) {
      setError('content', {
        message: photos ? 'Write a message or add a photo.' : 'Write a message before sharing.',
      });
      return;
    }
    if (photos && !photos.ready) return;
    try {
      await onShare(content, images);
      reset({ content: '' });
      photos?.clear();
    } catch (failure) {
      applyServerErrors(failure, ['content'], setError);
    }
  }
  const errorId = `${id}-error`;
  return (
    <form
      className={`fellowship-composer ${reply ? 'fellowship-reply-form' : 'fellowship-main-composer'}`}
      onSubmit={handleSubmit(submit)}
      noValidate
    >
      <label className="sr-only" htmlFor={id}>
        {reply ? 'Write a reply' : 'Share with the fellowship'}
      </label>
      <textarea
        {...register('content', { onChange: (event) => onDraftChange(event.target.value) })}
        id={id}
        aria-invalid={Boolean(errors.content)}
        aria-describedby={errors.content ? errorId : undefined}
        rows={reply ? 1 : 2}
        placeholder={
          reply ? 'Write a thoughtful reply…' : 'Share an update or start a conversation…'
        }
      />
      <FormError id={errorId} message={errors.content?.message} />
      {photos && <PickedPhotos photos={photos} />}
      <div className="fellowship-composer-actions">
        {photos && <PhotoButton photos={photos} />}
        <button
          className="btn btn-small"
          type="submit"
          disabled={busy || empty || (photos ? !photos.ready : false)}
        >
          {busy ? 'Sharing…' : photos?.uploading ? 'Uploading…' : reply ? 'Reply' : 'Post'}
        </button>
      </div>
    </form>
  );
}
