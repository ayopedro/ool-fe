import { z } from 'zod';
import { useProfileName } from '../useProfileName';
import { useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { submitFeedback } from '../api/recognition-feedback';
import { toast } from 'sonner';
import { applyServerErrors, formErrorMessage } from '../../auth/formErrors';
import { FormError } from '../../components/FormError';
import { AuthorFields } from './AuthorFields';

const feedbackFormSchema = z.object({
  content: z
    .string()
    .trim()
    .min(1, 'Write your feedback.')
    .max(5000, 'Use 5,000 characters or fewer.'),
  anonymous: z.boolean(),
  authorName: z.string().trim().max(120, 'Use 120 characters or fewer.'),
});

export type FeedbackForm = z.infer<typeof feedbackFormSchema>;

/** Private feedback for the church team. Open to everyone; signed-in members don't need to give their name. */
export const FEEDBACK_INTRO =
  'Tell the church team what’s working and what we could do better. Only authorised staff read it.';

/** `inModal` leaves the heading to the modal; `onSubmitted` runs once it has been sent. */
export function FeedbackForm({
  inModal = false,
  onSubmitted,
}: { inModal?: boolean; onSubmitted?: () => void } = {}) {
  const profileName = useProfileName();
  const {
    register,
    handleSubmit,
    reset,
    setError: setFieldError,
    control,
    formState: { errors, isSubmitting },
  } = useForm<FeedbackForm>({
    resolver: zodResolver(feedbackFormSchema),
    defaultValues: { content: '', anonymous: false, authorName: '' },
  });
  const anonymous = useWatch({ control, name: 'anonymous' });
  async function submit(values: FeedbackForm) {
    if (!values.anonymous && !profileName && !values.authorName) {
      setFieldError('authorName', { message: 'Add your name, or send it anonymously.' });
      return;
    }
    try {
      await submitFeedback(
        values.anonymous
          ? { content: values.content, anonymous: true }
          : {
              content: values.content,
              anonymous: false,
              ...(profileName ? {} : { authorName: values.authorName }),
            },
      );
      reset();
      toast.success('Thank you. Your feedback went privately to the church team.');
      onSubmitted?.();
    } catch (failure) {
      applyServerErrors(failure, ['content', 'authorName'], setFieldError);
      toast.error(
        formErrorMessage(failure, 'Your feedback could not be sent.', ['content', 'authorName']),
      );
    }
  }

  return (
    <form
      className={`feedback-form recognition-panel${inModal ? ' is-in-modal' : ''}`}
      onSubmit={handleSubmit(submit)}
      noValidate
    >
      {!inModal && (
        <div>
          <h2>Share private feedback</h2>
          <p>{FEEDBACK_INTRO}</p>
        </div>
      )}
      <label htmlFor="feedback-content">Your feedback</label>
      <textarea
        placeholder="What went well, and what could be better?"
        id="feedback-content"
        rows={5}
        maxLength={5000}
        {...register('content')}
        aria-invalid={Boolean(errors.content)}
        aria-describedby={`feedback-content-help${errors.content ? ' feedback-content-error' : ''}`}
      />
      <p className="recognition-hint" id="feedback-content-help">
        This is never shown publicly.
      </p>
      <FormError id="feedback-content-error" message={errors.content?.message} />
      <AuthorFields
        prefix="feedback"
        profileName={profileName}
        anonymous={anonymous}
        register={register}
        error={errors.authorName?.message}
      />
      <button className="btn" type="submit" disabled={isSubmitting}>
        {isSubmitting ? 'Sending…' : 'Send feedback'}
      </button>
    </form>
  );
}
