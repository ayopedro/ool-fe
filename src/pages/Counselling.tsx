import { useEffect, useState } from 'react';
import { Pagination } from '../components/Pagination';
import { PAGE_SIZE } from '../components/pageSize';
import { Loading } from '../components/Loading';
import { formatDateTime } from '../lib/dates';
import { toast } from 'sonner';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Link } from 'react-router-dom';
import { ApiError } from '../auth/api';
import { applyServerErrors, formErrorMessage } from '../auth/formErrors';
import { useAuth } from '../auth/useAuth';
import { hasAdminScope } from '../auth/permissions';
import { FormError } from '../components/FormError';
import { counsellingSchema, submitCounsellingRequest } from '../counselling/api';
import type { CounsellingForm, CounsellingPage } from '../counselling/api';
import './ChurchPages.css';
import './Counselling.css';

export function Counselling() {
  const {
    register,
    handleSubmit,
    reset,
    setError: setFieldError,
    formState: { errors },
  } = useForm<CounsellingForm>({
    resolver: zodResolver(counsellingSchema),
    defaultValues: { email: '', name: '', message: '' },
  });
  const [busy, setBusy] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  async function submit(values: CounsellingForm) {
    if (busy) return;
    setBusy(true);
    try {
      await submitCounsellingRequest(values);
      reset();
      setSubmitted(true);
      toast.success('Your request was sent.');
    } catch (failure) {
      applyServerErrors(failure, ['email', 'name', 'message'], setFieldError);
      toast.error(
        failure instanceof ApiError && failure.status === 429
          ? 'Too many requests. Please wait a little while before trying again.'
          : formErrorMessage(failure, 'Could not send your request. Please try again.', [
              'email',
              'name',
              'message',
            ]),
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <div className="church-page-hero" data-eyebrow="Counselling">
        <h1>Talk to someone</h1>
        <p>
          You can ask the church for counselling support, whether or not you are part of the church.
        </p>
      </div>
      <section className="section connect-layout counselling-layout">
        <div className="counselling-intro">
          <h2>Start with a request</h2>
          <p>
            Leave an email address and the counselling team can follow up with you. You do not need
            to tell us your story here; share only what you feel comfortable sharing.
          </p>
          <p>
            Requests are intended for specifically authorised counselling staff. Contact the church
            for its privacy and safeguarding policies.
          </p>
          <div className="counselling-urgent">
            <h3>Need urgent help?</h3>
            <p>
              This form is not for emergencies and may not be read immediately. If you or someone
              else is in immediate danger, contact your local emergency services or go to a safe
              place and seek urgent help.
            </p>
          </div>
        </div>
        {submitted ? (
          <div className="connect-panel" role="status">
            <h2>Request received</h2>
            <p>
              Thank you for reaching out. The church can follow up using the email address you
              provided.
            </p>
            <Link className="link" to="/care">
              Return to care and support
            </Link>
          </div>
        ) : (
          <form className="connect-form" onSubmit={handleSubmit(submit)} noValidate>
            <div>
              <h2>Request support</h2>
              <p>We need your email address and a short note so the team can follow up.</p>
            </div>
            <label>
              Email address
              <input
                {...register('email')}
                type="email"
                autoComplete="email"
                required
                maxLength={320}
                aria-invalid={Boolean(errors.email)}
                aria-describedby={errors.email ? 'counselling-email-error' : undefined}
              />
              <FormError id="counselling-email-error" message={errors.email?.message} />
            </label>
            <label>
              Name (optional)
              <input
                {...register('name')}
                autoComplete="name"
                maxLength={120}
                aria-invalid={Boolean(errors.name)}
                aria-describedby={errors.name ? 'counselling-name-error' : undefined}
              />
              <FormError id="counselling-name-error" message={errors.name?.message} />
            </label>
            <label>
              Anything you would like us to know?
              <textarea
                {...register('message')}
                rows={5}
                maxLength={2000}
                required
                aria-invalid={Boolean(errors.message)}
                aria-describedby={`counselling-message-hint${errors.message ? ' counselling-message-error' : ''}`}
              />
              <span className="counselling-hint" id="counselling-message-hint">
                Please avoid sharing sensitive details in this form.
              </span>
              <FormError id="counselling-message-error" message={errors.message?.message} />
            </label>
            <button className="btn" type="submit" disabled={busy}>
              {busy ? 'Sending…' : 'Send request'}
            </button>
          </form>
        )}
      </section>
    </>
  );
}

export function CounsellingStaff() {
  const { user, loading, error } = useAuth();
  const canRead = hasAdminScope(user, 'counselling:read');
  return (
    <div className="counselling-staff">
      <h1>Counselling requests</h1>
      <p>
        These requests are for authorised counselling staff. Use the supplied email address to
        follow up.
      </p>
      {loading ? (
        <Loading>Checking your access…</Loading>
      ) : error ? (
        <p role="alert" className="error">
          {error}
        </p>
      ) : !canRead ? (
        <p role="alert">You do not have permission to view counselling requests.</p>
      ) : (
        <CounsellingList key={user?.id} />
      )}
    </div>
  );
}

function CounsellingList() {
  const { request } = useAuth();
  const [offset, setOffset] = useState(0);
  const [history, setHistory] = useState<number[]>([]);
  const [page, setPage] = useState<CounsellingPage | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let active = true;
    request<CounsellingPage>(`counselling/requests?offset=${offset}&limit=${PAGE_SIZE}`, 'GET')
      .then((result) => {
        if (active) setPage(result);
      })
      .catch((failure: unknown) => {
        if (active)
          setError(
            failure instanceof ApiError && failure.status === 403
              ? 'You do not have permission to view counselling requests.'
              : failure instanceof Error
                ? failure.message
                : 'Could not load requests. Please try again.',
          );
      });
    return () => {
      active = false;
    };
  }, [request, offset, attempt]);

  function navigate(next: number, previous: number[]) {
    setPage(null);
    setError(null);
    setHistory(previous);
    setOffset(next);
  }

  return (
    <div className="counselling-requests">
      {error ? (
        <div role="alert">
          <p>{error}</p>
          <button
            className="btn btn-ghost btn-small"
            type="button"
            onClick={() => {
              setError(null);
              setAttempt((value) => value + 1);
            }}
          >
            Try again
          </button>
        </div>
      ) : !page ? (
        <Loading>Loading requests…</Loading>
      ) : page.items.length === 0 ? (
        <p>No requests to show.</p>
      ) : (
        <ul>
          {page.items.map((item) => (
            <li key={item.id}>
              <div className="counselling-request-heading">
                <strong>{item.name || 'Name not provided'}</strong>
                <time dateTime={item.createdAt}>{formatDateTime(item.createdAt)}</time>
              </div>
              <p>
                <a className="link" href={`mailto:${encodeURIComponent(item.email)}`}>
                  {item.email}
                </a>
              </p>
              {item.message && <p className="counselling-message">{item.message}</p>}
            </li>
          ))}
        </ul>
      )}
      {page && (
        <Pagination
          page={history.length + 1}
          hasNext={page.nextOffset !== null}
          onPage={(next) =>
            next > history.length + 1
              ? navigate(page.nextOffset!, [...history, offset])
              : navigate(history[history.length - 1], history.slice(0, -1))
          }
        />
      )}
    </div>
  );
}
