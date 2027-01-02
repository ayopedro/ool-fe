import { z } from 'zod';
import { testimonySchema } from '../../../common/testimonies/api/testimonies';
import { useAuth } from '../../../common/auth/useAuth';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { toast } from 'sonner';
import { applyServerErrors, formErrorMessage } from '../../../common/auth/formErrors';
import { Link } from 'react-router-dom';
import { FormError } from '../../../common/components/FormError';

const submissionFormSchema = z.object({
  content: testimonySchema.shape.content,
  attribution: z.enum(['anonymous', 'named']),
});

export type SubmissionForm = z.infer<typeof submissionFormSchema>;

export function SubmitTestimony() {
  const { user, request } = useAuth();
  const {
    register,
    handleSubmit,
    reset,
    setError: setFieldError,
    formState: { errors, isSubmitting },
  } = useForm<SubmissionForm>({
    resolver: zodResolver(submissionFormSchema),
    defaultValues: { content: '', attribution: 'anonymous' },
  });
  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  async function submit(values: SubmissionForm) {
    setError(null);
    try {
      await request('testimonies', 'POST', {
        content: values.content,
        anonymous: values.attribution === 'anonymous',
      });
      reset();
      setSubmitted(true);
      toast.success('Your testimony was submitted for review.');
    } catch (failure) {
      applyServerErrors(failure, ['content'], setFieldError);
      setError(
        `${formErrorMessage(failure, 'Your testimony could not be submitted.', ['content'])} If the connection was interrupted, check with the church before submitting again to avoid duplicates.`,
      );
      toast.error('Your testimony could not be submitted. See the guidance below.');
    }
  }

  return (
    <div className="testimony-workspace">
      <h1>Share your testimony</h1>
      <p>
        Share what God has done in your life. The church will review your story before it appears on
        the website.
      </p>
      <p>
        Your name is visible to the review team even if you choose to share anonymously. Please
        avoid including information about others without their permission.
      </p>
      {!user?.profile && (
        <p className="testimony-notice">
          A member profile is required to share a testimony.{' '}
          <Link className="link" to="/portal/profile">
            Set up your profile
          </Link>
          .
        </p>
      )}
      {submitted ? (
        <div className="testimony-panel" role="status">
          <h2>Thank you for sharing</h2>
          <p>Your testimony has been submitted for review. It is not public yet.</p>
          <button
            className="testimony-text-button"
            type="button"
            onClick={() => setSubmitted(false)}
          >
            Share another testimony
          </button>
        </div>
      ) : (
        <form className="testimony-panel" onSubmit={handleSubmit(submit)} noValidate>
          <label htmlFor="testimony-content">Your testimony</label>
          <p id="testimony-content-help">
            Up to 5,000 characters. Your story will be public if approved.
          </p>
          <textarea
            placeholder="Share what God has done, in your own words"
            id="testimony-content"
            rows={10}
            maxLength={5000}
            required
            {...register('content')}
            aria-invalid={Boolean(errors.content)}
            aria-describedby={`testimony-content-help${errors.content ? ' testimony-content-error' : ''}`}
          />
          <FormError id="testimony-content-error" message={errors.content?.message} />
          <fieldset>
            <legend>Public attribution</legend>
            <label className="testimony-choice">
              <input type="radio" value="anonymous" {...register('attribution')} /> Share
              anonymously
            </label>
            <label className="testimony-choice">
              <input type="radio" value="named" {...register('attribution')} /> Share with my
              profile name
            </label>
          </fieldset>
          {error && (
            <p className="testimony-error" role="alert">
              {error}
            </p>
          )}
          <button className="btn" type="submit" disabled={isSubmitting}>
            {isSubmitting ? 'Submitting…' : 'Submit for review'}
          </button>
        </form>
      )}
    </div>
  );
}
