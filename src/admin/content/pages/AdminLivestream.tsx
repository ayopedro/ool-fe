import { useEffect, useState, type FormEvent } from 'react';
import { Loading } from '../../../common/components/Loading';
import { toast } from 'sonner';
import { useContent } from '../../../common/content/ContentContext';
import {
  getLivestream,
  saveLivestream,
  validLivestream,
} from '../../../common/content/livestreamApi';
import type { Livestream } from '../../../common/content/schema';
import { isStreamUrl, youtubeEmbedUrl } from '../../../common/content/livestream';
import { NewTabIndicator } from '../../../common/components/NewTabIndicator';
import { MonitorPlay, Radio } from 'lucide-react';
import './AdminLivestream.css';
import { AccessGate } from '../../../common/components/AccessGate';
import { AdminPageHeader } from '../../layouts/AdminPageHeader';
import { errorMessage } from '../../../common/lib/errors';
import { ErrorState } from '../../../common/components/StateMessage';

export function AdminLivestream() {
  return (
    <div className="admin-page livestream-settings">
      <AdminPageHeader
        eyebrow="Content"
        title="Livestream"
        description="Go live on the website’s watch page, and choose which stream it plays."
      />
      <AccessGate
        scope="livestream:manage"
        denied="An administrator account with the livestream:manage permission is required to manage livestream settings."
      >
        <LivestreamForm />
      </AccessGate>
    </div>
  );
}

function LivestreamForm() {
  const { retryLivestream } = useContent();
  const [values, setValues] = useState<Livestream | null>(null);
  /** What the website has now, as last loaded or saved. */
  const [saved, setSaved] = useState<Livestream | null>(null);
  const [loading, setLoading] = useState(true);
  const [attempt, setAttempt] = useState(0);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [urlError, setUrlError] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    getLivestream(controller.signal)
      .then((settings) => {
        if (controller.signal.aborted) return;
        setValues(settings);
        setSaved(settings);
      })
      .catch((failure: unknown) => {
        if (!controller.signal.aborted)
          setError(errorMessage(failure, 'Could not load livestream settings.'));
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, [attempt]);

  /** Saves the settings, with the link tidied; false when it isn't valid. */
  async function save(next: Livestream, success: string) {
    if (busy) return;
    const settings = { ...next, url: next.url.trim() };
    if (!validLivestream(settings)) {
      setUrlError(
        settings.url
          ? 'Enter an http:// or https:// link of at most 2,048 characters.'
          : 'Add the stream link before going live.',
      );
      return;
    }
    setUrlError(null);
    setError(null);
    setBusy(true);
    try {
      const saved = await saveLivestream(settings);
      setValues(saved);
      setSaved(saved);
      retryLivestream();
      toast.success(success);
    } catch (failure) {
      toast.error(errorMessage(failure, 'Could not save livestream settings.'));
    } finally {
      setBusy(false);
    }
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (values) void save(values, 'Stream link saved.');
  }

  if (loading) return <Loading>Loading livestream settings…</Loading>;
  if (!values)
    return (
      <ErrorState
        title="Livestream settings could not be loaded"
        onRetry={() => {
          setError(null);
          setLoading(true);
          setAttempt((n) => n + 1);
        }}
      >
        {error}
      </ErrorState>
    );
  const live = Boolean(saved?.enabled);
  const embed = youtubeEmbedUrl(values.url.trim());
  const linkChanged = values.url.trim() !== (saved?.url ?? '');
  const linkKind = !values.url.trim()
    ? null
    : embed
      ? 'YouTube video: it will play on the watch page.'
      : isStreamUrl(values.url.trim())
        ? 'Not a YouTube video: visitors will be sent to it on its own website.'
        : null;
  return (
    <div className="livestream-layout">
      <section className={`livestream-status${live ? ' is-live' : ''}`} aria-live="polite">
        <div>
          <p className="livestream-state">
            <span aria-hidden="true" />
            {live ? 'Live on the website' : 'Off air'}
          </p>
          <p>
            {live
              ? 'Visitors to the watch page see the stream now.'
              : 'The watch page says you’re not streaming and shows the latest message.'}
          </p>
        </div>
        <div className="livestream-status-actions">
          <a className="link" href="/live" target="_blank" rel="noopener noreferrer">
            Open the watch page <NewTabIndicator />
          </a>
          <button
            className={live ? 'btn btn-ghost' : 'btn'}
            type="button"
            disabled={busy}
            onClick={() =>
              void save(
                { url: values.url, enabled: !live },
                live ? 'The stream is off air.' : 'You’re live on the website.',
              )
            }
          >
            <Radio size={16} aria-hidden="true" />
            {busy ? 'Saving…' : live ? 'Take off air' : 'Go live'}
          </button>
        </div>
      </section>

      <div className="livestream-grid">
        <div className="livestream-column">
          <form className="livestream-form" onSubmit={submit} noValidate>
            <div className="livestream-form-heading">
              <span className="livestream-step" aria-hidden="true">
                1
              </span>
              <div>
                <h2>Stream link</h2>
                <p>Paste the YouTube link for the service before you go live.</p>
              </div>
            </div>
            <label htmlFor="livestream-url">YouTube or stream link</label>
            <input
              id="livestream-url"
              type="url"
              inputMode="url"
              placeholder="https://www.youtube.com/watch?v=…"
              maxLength={2048}
              value={values.url}
              disabled={busy}
              aria-invalid={Boolean(urlError)}
              aria-describedby={`livestream-hint${urlError ? ' livestream-url-error' : ''}`}
              onChange={(event) => {
                setValues({ ...values, url: event.target.value });
                setUrlError(null);
              }}
            />
            <p id="livestream-hint" className="livestream-hint">
              {linkKind ??
                'YouTube video links play on the website. Other links open on their own site.'}
            </p>
            {urlError && (
              <p id="livestream-url-error" className="error" role="alert">
                {urlError}
              </p>
            )}
            <div className="livestream-form-actions">
              <button className="btn" type="submit" disabled={busy || !linkChanged}>
                {busy ? 'Saving…' : 'Save link'}
              </button>
              {linkChanged && live && (
                <span>Saving changes the stream visitors see straight away.</span>
              )}
            </div>
          </form>

          <section className="livestream-after" aria-labelledby="livestream-after-title">
            <div className="livestream-form-heading">
              <span className="livestream-step" aria-hidden="true">
                2
              </span>
              <div>
                <h2 id="livestream-after-title">After the service</h2>
                <p>
                  Take the stream off air, then add it as a recording so people can catch up on the
                  message. The watch page shows the latest one between services.
                </p>
              </div>
            </div>
            <a className="link" href="/studio" target="_blank" rel="noopener noreferrer">
              Add a recording in the content studio <NewTabIndicator />
            </a>
          </section>
        </div>

        <section className="livestream-preview-card" aria-labelledby="livestream-preview-title">
          <div className="livestream-preview-heading">
            <h2 id="livestream-preview-title">Preview</h2>
            <span className={`livestream-badge${live ? ' is-live' : ''}`}>
              {live ? 'On the watch page' : 'Not public yet'}
            </span>
          </div>
          <div className="livestream-preview">
            {embed ? (
              <iframe
                src={embed}
                title="Stream preview"
                allow="encrypted-media; picture-in-picture"
                referrerPolicy="strict-origin-when-cross-origin"
              />
            ) : (
              <div className="livestream-preview-empty">
                <MonitorPlay size={24} aria-hidden="true" />
                <p>
                  {values.url.trim()
                    ? 'This link can’t be previewed here. Visitors will open it on its own site.'
                    : 'Paste a YouTube link to check the stream here before you go live.'}
                </p>
              </div>
            )}
          </div>
          <p className="livestream-hint">Check the right service is playing before you go live.</p>
        </section>
      </div>
    </div>
  );
}
