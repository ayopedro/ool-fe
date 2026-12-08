import { useEffect, useState } from 'react';
import { Loading } from '../components/Loading';
import { toast } from 'sonner';
import { useConfirmation } from '../components/Confirmation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Link } from 'react-router-dom';
import { useAuth } from '../auth/useAuth';
import { hasAdminScope } from '../auth/permissions';
import { applyServerErrors, formErrorMessage } from '../auth/formErrors';
import { FormError } from '../components/FormError';
import { getPublicTestimonies, testimonySchema } from '../testimonies/api';
import type { PendingTestimony, PublicTestimony } from '../testimonies/api';
import './Testimonies.css';
import { AdminPageHeader } from '../components/AdminPageHeader';

function message(failure: unknown) {
  return failure instanceof Error ? failure.message : 'Something went wrong. Please try again.';
}

export function PublicTestimonies() {
  const [items, setItems] = useState<PublicTestimony[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    getPublicTestimonies(controller.signal)
      .then((result) => {
        if (!controller.signal.aborted) setItems(result);
      })
      .catch((failure: unknown) => {
        if (!controller.signal.aborted) setError(message(failure));
      });
    return () => controller.abort();
  }, [attempt]);

  return (
    <section className="section testimony-public" aria-labelledby="testimonies-heading">
      <h2 id="testimonies-heading">Stories from our community</h2>
      <p>These testimonies have been shared by members and approved by the church.</p>
      {error ? (
        <div role="alert">
          <p>Testimonies could not be loaded. {error}</p>
          <button
            className="testimony-text-button"
            type="button"
            onClick={() => {
              setError(null);
              setItems(null);
              setAttempt((value) => value + 1);
            }}
          >
            Try again
          </button>
        </div>
      ) : items === null ? (
        <Loading>Loading testimonies…</Loading>
      ) : items.length === 0 ? (
        <p>No testimonies have been published yet.</p>
      ) : (
        <div className="testimony-public-list">
          {items.map((item) => (
            <article key={item.id}>
              <p className="testimony-content">{item.content}</p>
              <p className="testimony-author">{item.authorName || 'Anonymous'}</p>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}

const submissionFormSchema = z.object({
  content: testimonySchema.shape.content,
  attribution: z.enum(['anonymous', 'named']),
});
type SubmissionForm = z.infer<typeof submissionFormSchema>;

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

export function AdminTestimonies() {
  const { user, loading, error } = useAuth();
  const allowed = hasAdminScope(user, 'testimonies:moderate');
  return (
    <div className="admin-page testimony-workspace">
      <AdminPageHeader
        eyebrow="COMMUNICATIONS"
        title="Testimonies"
        description="Review member stories before they are published. Rejected stories are not published."
      />
      {loading ? (
        <Loading>Checking your access…</Loading>
      ) : error ? (
        <p className="testimony-error" role="alert">
          {error}
        </p>
      ) : !user || !allowed ? (
        <p>Administrator access and the testimonies:moderate permission are required.</p>
      ) : (
        <TestimonyReview key={user.id} />
      )}
    </div>
  );
}

function TestimonyReview() {
  const confirm = useConfirmation();
  const { request } = useAuth();
  const [items, setItems] = useState<PendingTestimony[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let active = true;
    request<PendingTestimony[]>('testimonies/pending', 'GET')
      .then((result) => {
        if (active) setItems(result);
      })
      .catch((failure: unknown) => {
        if (active) setError(message(failure));
      });
    return () => {
      active = false;
    };
  }, [request, attempt]);

  async function review(item: PendingTestimony, action: 'approve' | 'reject') {
    if (
      busy ||
      !(await confirm({
        message:
          action === 'approve'
            ? 'Approve and publish this testimony?'
            : 'Reject this testimony? It will not be published.',
        confirmLabel: action === 'approve' ? 'Approve and publish' : 'Reject',
      }))
    )
      return;
    setBusy(item.id);
    setError(null);
    try {
      await request(`testimonies/${encodeURIComponent(item.id)}/${action}`, 'POST');
      setItems((current) => current?.filter((entry) => entry.id !== item.id) ?? null);
      toast.success(
        action === 'approve' ? 'Testimony approved and published.' : 'Testimony rejected.',
      );
    } catch (failure) {
      setError(`${message(failure)} Refresh the queue before trying again.`);
      toast.error('The review could not be completed. Refresh the queue before trying again.');
    } finally {
      setBusy(null);
    }
  }

  return (
    <section aria-labelledby="pending-testimonies">
      <h2 id="pending-testimonies">Awaiting review</h2>
      {error && (
        <div role="alert">
          <p className="testimony-error">{error}</p>
          <button
            className="testimony-text-button"
            type="button"
            disabled={busy !== null}
            onClick={() => {
              setError(null);
              setItems(null);
              setAttempt((value) => value + 1);
            }}
          >
            Refresh queue
          </button>
        </div>
      )}
      {items === null && !error ? (
        <Loading>Loading testimonies…</Loading>
      ) : items?.length === 0 ? (
        <p>No testimonies are awaiting review.</p>
      ) : (
        <div className="testimony-review-list">
          {items?.map((item) => (
            <article className="testimony-panel" key={item.id}>
              <p>
                <strong>
                  {item.author.firstName} {item.author.lastName}
                </strong>{' '}
                · {item.anonymous ? 'Publish anonymously' : 'Publish with name'}
              </p>
              <p className="testimony-content">{item.content}</p>
              <div className="testimony-actions">
                <button
                  className="btn"
                  type="button"
                  disabled={busy !== null || error !== null}
                  onClick={() => review(item, 'approve')}
                >
                  Approve and publish
                </button>
                <button
                  className="testimony-secondary"
                  type="button"
                  disabled={busy !== null || error !== null}
                  onClick={() => review(item, 'reject')}
                >
                  Reject
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
