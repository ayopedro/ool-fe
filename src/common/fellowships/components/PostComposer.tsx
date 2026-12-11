import { z } from 'zod';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { applyServerErrors } from '../../auth/formErrors';
import { FormError } from '../../components/FormError';

const postSchema = z.object({
  content: z.string().trim().min(1, 'Write a message before sharing.'),
});

export type PostValues = z.infer<typeof postSchema>;

export function PostComposer({
  id,
  draft,
  onDraftChange,
  onShare,
  busy,
  reply = false,
}: {
  id: string;
  draft: string;
  onDraftChange: (value: string) => void;
  onShare: (content: string) => Promise<void>;
  busy: boolean;
  reply?: boolean;
}) {
  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors },
  } = useForm<PostValues>({ resolver: zodResolver(postSchema), defaultValues: { content: draft } });
  async function submit({ content }: PostValues) {
    try {
      await onShare(content);
      reset({ content: '' });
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
      <label className={reply ? 'sr-only' : undefined} htmlFor={id}>
        {reply ? 'Write a reply' : 'Share with the fellowship'}
      </label>
      <textarea
        {...register('content', { onChange: (event) => onDraftChange(event.target.value) })}
        id={id}
        aria-invalid={Boolean(errors.content)}
        aria-describedby={errors.content ? errorId : undefined}
        rows={reply ? 2 : 3}
        required
        placeholder={
          reply ? 'Write a thoughtful reply…' : 'Share an update or start a conversation…'
        }
      />
      <FormError id={errorId} message={errors.content?.message} />
      <button
        className={`btn${reply ? ' btn-small' : ''}`}
        type="submit"
        disabled={busy || !draft.trim()}
      >
        {busy ? 'Sharing…' : reply ? 'Share reply' : 'Share post'}
      </button>
    </form>
  );
}
