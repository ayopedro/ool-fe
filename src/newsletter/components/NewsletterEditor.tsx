import { useConfirmation } from '../../components/useConfirmation';
import { useState, useCallback, useEffect } from 'react';
import {
  type PublishedNewsletter,
  getPublishedNewsletters,
  sendNewsletter,
} from '../api/newsletter';
import { useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { type CampaignRecord, readCampaigns, saveCampaign, removeCampaign } from '../campaigns';
import { messageFor } from '../messages';
import { toast } from 'sonner';
import { serverFieldMessage, formErrorMessage } from '../../auth/formErrors';
import { Link } from 'react-router-dom';
import { Loading } from '../../components/Loading';
import { FormError } from '../../components/FormError';
import { RichArticle } from '../../site/components/RichArticle';
import { NewsletterCampaign } from './NewsletterCampaign';

export function NewsletterEditor({ userId }: { userId: string }) {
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
