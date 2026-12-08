import { useCallback, useEffect, useState } from 'react';
import { Loading } from '../../components/Loading';
import { useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { toast } from 'sonner';
import { Link } from 'react-router-dom';
import { ApiError } from '../../auth/api/auth';
import { useAuth } from '../../auth/useAuth';
import { hasAdminScope } from '../../auth/permissions';
import { emailField } from '../../auth/formSchemas';
import { applyServerErrors, formErrorMessage, serverFieldMessage } from '../../auth/formErrors';
import { FormError } from '../../components/FormError';
import { RichArticle } from '../../site/components/RichArticle';
import { NewsletterCampaign } from '../components/NewsletterCampaign';
import { useConfirmation } from '../../components/useConfirmation';
import {
  getPublishedNewsletters,
  sendNewsletter,
  subscribe,
  updateSubscription,
} from '../api/newsletter';
import type { PublishedNewsletter } from '../api/newsletter';
import { readCampaigns, removeCampaign, saveCampaign } from '../campaigns';
import type { CampaignRecord } from '../campaigns';
import './Newsletter.css';
import { AdminPageHeader } from '../../layouts/AdminPageHeader';
import { errorMessage } from '../../lib/errors';

function messageFor(failure: unknown) {
  return errorMessage(failure, 'Something went wrong. Please try again.');
}

export function Newsletter() {
  const schema = z.object({ email: emailField });
  type Values = z.infer<typeof schema>;
  const {
    register,
    handleSubmit,
    reset,
    setError: setFieldError,
    formState: { errors },
  } = useForm<Values>({ resolver: zodResolver(schema), defaultValues: { email: '' } });
  const [busy, setBusy] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  async function submit({ email }: Values) {
    if (busy) return;
    setBusy(true);
    try {
      await subscribe(email.trim());
      setSubmitted(true);
      toast.success('Subscription request received.');
    } catch (failure) {
      applyServerErrors(failure, ['email'], setFieldError);
      toast.error(formErrorMessage(failure, 'Something went wrong. Please try again.', ['email']));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="newsletter-page page-top">
      <Link className="link" to="/">
        ← Home
      </Link>
      <h1>Stay in touch</h1>
      <p className="newsletter-intro">
        Receive news and updates from Oasis of Life. You don’t need an account to subscribe.
      </p>
      {submitted ? (
        <div className="newsletter-result" role="status">
          <h2>Check your inbox</h2>
          <p>
            If your address is eligible, we’ll send a confirmation email. Follow its link to
            complete your subscription.
          </p>
          <button
            className="newsletter-text-button"
            type="button"
            onClick={() => {
              setSubmitted(false);
              reset();
            }}
          >
            Use another email address
          </button>
        </div>
      ) : (
        <form className="newsletter-form" onSubmit={handleSubmit(submit)} noValidate>
          <label>
            Email address
            <input
              {...register('email')}
              aria-invalid={Boolean(errors.email)}
              aria-describedby={errors.email ? 'newsletter-email-error' : undefined}
              type="email"
              autoComplete="email"
              maxLength={320}
              required
            />
            <FormError id="newsletter-email-error" message={errors.email?.message} />
          </label>
          <p>
            We’ll ask you to confirm by email. You can unsubscribe using the link in any newsletter.
          </p>
          <button className="btn" type="submit" disabled={busy}>
            {busy ? 'Submitting…' : 'Subscribe'}
          </button>
        </form>
      )}
    </div>
  );
}

export function NewsletterTokenAction({ action }: { action: 'confirm' | 'unsubscribe' }) {
  const [token, setToken] = useState(() =>
    new URLSearchParams(window.location.search).get('token'),
  );
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const confirm = action === 'confirm';

  useEffect(() => {
    const url = new URL(window.location.href);
    if (url.searchParams.has('token')) {
      url.searchParams.delete('token');
      window.history.replaceState(
        window.history.state,
        '',
        `${url.pathname}${url.search}${url.hash}`,
      );
    }
  }, []);

  async function submit() {
    if (!token || busy) return;
    setBusy(true);
    setError(null);
    try {
      await updateSubscription(action, token);
      setToken(null);
      setDone(true);
      toast.success(confirm ? 'Your subscription is confirmed.' : 'You have been unsubscribed.');
    } catch (failure) {
      setError(
        failure instanceof ApiError && failure.status === 400
          ? 'This link is invalid or has expired. Please use a recent email or subscribe again.'
          : messageFor(failure),
      );
      toast.error('The request could not be completed. Check the guidance below.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="newsletter-page page-top">
      <Link className="link" to="/newsletter">
        ← Newsletter
      </Link>
      <h1>{confirm ? 'Confirm your subscription' : 'Unsubscribe from the newsletter'}</h1>
      {done ? (
        <p className="newsletter-intro" role="status">
          {confirm
            ? 'Your subscription is confirmed. Thank you for joining us.'
            : 'You have been unsubscribed from the newsletter.'}
        </p>
      ) : token ? (
        <>
          <p className="newsletter-intro">
            {confirm
              ? 'Choose confirm to receive the Oasis of Life newsletter.'
              : 'Choose unsubscribe to stop receiving the Oasis of Life newsletter.'}
          </p>
          {error && (
            <p className="error newsletter-feedback" role="alert">
              {error}
            </p>
          )}
          <button className="btn newsletter-action" type="button" onClick={submit} disabled={busy}>
            {busy ? 'Please wait…' : confirm ? 'Confirm subscription' : 'Unsubscribe'}
          </button>
        </>
      ) : (
        <p className="newsletter-intro" role="alert">
          This link is missing its token. Open the link in your email, or{' '}
          <Link className="link" to="/newsletter">
            subscribe again
          </Link>
          .
        </p>
      )}
    </div>
  );
}

export function AdminNewsletter() {
  const { user, loading, error: authError } = useAuth();
  const canSend = hasAdminScope(user, 'newsletter:send');

  return (
    <div className="admin-page admin-page-narrow newsletter-admin">
      <AdminPageHeader
        eyebrow="COMMUNICATIONS"
        title="Newsletter"
        description="Write and publish a newsletter in the content editor, then review and send it to confirmed subscribers here. Publishing does not send an email."
      />
      {loading && <Loading>Checking your access…</Loading>}
      {authError && (
        <p className="error" role="alert">
          {authError}
        </p>
      )}
      {!loading && !authError && user && !canSend && (
        <p className="newsletter-feedback">
          An administrator account with the newsletter:send permission is required to send
          newsletters.
        </p>
      )}
      {!loading && canSend && user && <NewsletterEditor key={user.id} userId={user.id} />}
    </div>
  );
}

function NewsletterEditor({ userId }: { userId: string }) {
  const confirm = useConfirmation();
  const [newsletters, setNewsletters] = useState<PublishedNewsletter[]>([]);
  const {
    register,
    handleSubmit,
    control,
    setValue,
    setError: setFieldError,
    formState: { errors },
  } = useForm<{ selectedId: string }>({
    resolver: zodResolver(
      z.object({ selectedId: z.string().min(1, 'Select a published newsletter.') }),
    ),
    defaultValues: { selectedId: '' },
  });
  const selectedId = useWatch({ control, name: 'selectedId' });
  const [listLoading, setListLoading] = useState(false);
  const [listError, setListError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState<{ records: CampaignRecord[]; error: string | null }>(() => {
    try {
      return { records: readCampaigns(userId), error: null };
    } catch (failure) {
      return {
        records: [],
        error: `Cannot read saved campaigns: ${messageFor(failure)} Check delivery before sending.`,
      };
    }
  });
  const selected = newsletters.find((item) => item.id === selectedId);
  const duplicate =
    selected &&
    saved.records.some(
      (record) => record.documentId === selected.id && record.revision === selected.revision,
    );

  const updateCampaign = useCallback(
    (record: CampaignRecord) => {
      saveCampaign(userId, record);
      setSaved((current) => ({
        ...current,
        records: [...current.records.filter((item) => item.requestId !== record.requestId), record],
      }));
    },
    [userId],
  );

  const forgetCampaign = useCallback(
    (requestId: string) => {
      removeCampaign(userId, requestId);
      setSaved((current) => ({
        ...current,
        records: current.records.filter((item) => item.requestId !== requestId),
      }));
    },
    [userId],
  );

  useEffect(() => {
    const controller = new AbortController();
    setListLoading(true);
    setListError(null);
    setValue('selectedId', '');
    Promise.resolve()
      .then(() => getPublishedNewsletters(controller.signal))
      .then((items) => {
        if (!controller.signal.aborted) setNewsletters(items);
      })
      .catch((failure: unknown) => {
        if (!controller.signal.aborted) setListError(messageFor(failure));
      })
      .finally(() => {
        if (!controller.signal.aborted) setListLoading(false);
      });
    return () => controller.abort();
  }, [attempt, setValue]);

  useEffect(() => {
    function sync(event: StorageEvent) {
      if (event.storageArea !== localStorage) return;
      try {
        setSaved({ records: readCampaigns(userId), error: null });
      } catch (failure) {
        setSaved((current) => ({
          ...current,
          error: `Cannot read saved campaigns: ${messageFor(failure)} Check delivery before sending.`,
        }));
      }
    }
    window.addEventListener('storage', sync);
    return () => window.removeEventListener('storage', sync);
  }, [userId]);

  async function submit() {
    if (busy) return;
    if (!selected || duplicate || saved.error) {
      setError('Select a published newsletter before sending.');
      return;
    }
    if (
      !(await confirm({
        message: `Send “${selected.subject}” to all confirmed subscribers?`,
        confirmLabel: 'Send newsletter',
      }))
    )
      return;
    setBusy(true);
    setError(null);
    try {
      const record = {
        documentId: selected.id,
        revision: selected.revision,
        requestId: crypto.randomUUID(),
      };
      updateCampaign(record);
      setValue('selectedId', '');
      const response = await sendNewsletter(record.documentId, record.revision, record.requestId);
      if (response.campaignId !== record.requestId)
        throw new Error(
          'The server returned an unexpected campaign ID. Check delivery before sending again.',
        );
      updateCampaign({ ...record, campaignId: response.campaignId });
      toast.success('Newsletter campaign started.');
    } catch (failure) {
      const fieldError = serverFieldMessage(failure, 'documentId');
      if (fieldError) setFieldError('selectedId', { type: 'server', message: fieldError });
      setError(
        `${formErrorMessage(failure, 'Something went wrong. Please try again.', ['documentId'])} Check the saved campaign or resume the same request before sending again.`,
      );
      toast.error('The campaign could not be started. Check the recovery guidance below.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <form className="newsletter-form" onSubmit={handleSubmit(submit)} noValidate>
        <Link className="link" to="/studio">
          Open content editor
        </Link>
        <p>
          Sanity editor sign-in is separate from your church account. Published newsletters are
          public in the configured dataset.
        </p>
        <button
          className="newsletter-text-button newsletter-refresh"
          type="button"
          disabled={busy || listLoading}
          onClick={() => {
            setValue('selectedId', '');
            setError(null);
            setListLoading(true);
            setAttempt((value) => value + 1);
          }}
        >
          Refresh published newsletters
        </button>
        {listLoading && <Loading>Loading published newsletters…</Loading>}
        {listError && (
          <p className="error" role="alert">
            {listError}
          </p>
        )}
        {!listLoading && !listError && newsletters.length === 0 && (
          <p>No published newsletters yet. Create and publish one in the content editor.</p>
        )}
        {!listLoading && !listError && newsletters.length > 0 && (
          <label>
            Published newsletter
            <select
              {...register('selectedId', { onChange: () => setError(null) })}
              aria-invalid={Boolean(errors.selectedId)}
              aria-describedby={errors.selectedId ? 'newsletter-selection-error' : undefined}
              required
            >
              <option value="">Select a newsletter</option>
              {newsletters.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.subject}
                </option>
              ))}
            </select>
            <FormError id="newsletter-selection-error" message={errors.selectedId?.message} />
          </label>
        )}
        {selected && (
          <section className="newsletter-preview">
            <h2>{selected.subject}</h2>
            <p className="newsletter-hint">
              Content preview. An unsubscribe link is added to each email.
            </p>
            <RichArticle value={selected.body} />
          </section>
        )}
        {error && (
          <p className="error" role="alert">
            {error}
          </p>
        )}
        {saved.error && (
          <p className="error" role="alert">
            {saved.error}
          </p>
        )}
        {duplicate && (
          <p>Already tracked below. Check that campaign before sending this version again.</p>
        )}
        <button
          className="btn"
          type="submit"
          disabled={
            busy ||
            listLoading ||
            Boolean(listError) ||
            Boolean(saved.error) ||
            Boolean(duplicate) ||
            !selected
          }
        >
          {busy ? 'Starting…' : 'Send newsletter'}
        </button>
      </form>
      {saved.records.map((record) => (
        <NewsletterCampaign
          key={record.requestId}
          record={record}
          update={updateCampaign}
          remove={forgetCampaign}
          starting={busy}
        />
      ))}
    </>
  );
}
