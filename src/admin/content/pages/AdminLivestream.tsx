import { useEffect, useState, type FormEvent } from 'react';
import { Loading } from '../../../common/components/Loading';
import { toast } from 'sonner';
import { useAuth } from '../../../common/auth/useAuth';
import { hasAdminScope } from '../../../common/auth/permissions';
import { useContent } from '../../../common/content/ContentContext';
import {
  getLivestream,
  saveLivestream,
  validLivestream,
} from '../../../common/content/livestreamApi';
import type { Livestream } from '../../../common/content/schema';
import './AdminLivestream.css';
import { AdminPageHeader } from '../../layouts/AdminPageHeader';
import { errorMessage } from '../../../common/lib/errors';
import { ErrorState } from '../../../common/components/StateMessage';

export function AdminLivestream() {
  const { user, loading, error } = useAuth();
  const allowed = hasAdminScope(user, 'livestream:manage');
  return (
    <div className="admin-page admin-page-narrow livestream-settings">
      <AdminPageHeader
        eyebrow="Content"
        title="Livestream"
        description="Choose the stream link and whether it appears on the public website."
      />
      {loading && <Loading>Checking your access…</Loading>}
      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}
      {!loading && !error && user && !allowed && (
        <p>
          An administrator account with the livestream:manage permission is required to manage
          livestream settings.
        </p>
      )}
      {!loading && !error && user && allowed && <LivestreamForm key={user.id} />}
    </div>
  );
}

function LivestreamForm() {
  const { retryLivestream } = useContent();
  const [values, setValues] = useState<Livestream | null>(null);
  const [loading, setLoading] = useState(true);
  const [attempt, setAttempt] = useState(0);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [urlError, setUrlError] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    getLivestream(controller.signal)
      .then((settings) => {
        if (!controller.signal.aborted) setValues(settings);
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

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!values || busy) return;
    const settings = { ...values, url: values.url.trim() };
    if (!validLivestream(settings)) {
      setUrlError(
        'Enter an http:// or https:// link of at most 2,048 characters. A link is required when the stream is enabled.',
      );
      return;
    }
    setUrlError(null);
    setError(null);
    setBusy(true);
    try {
      setValues(await saveLivestream(settings));
      retryLivestream();
      toast.success('Livestream settings saved.');
    } catch (failure) {
      toast.error(errorMessage(failure, 'Could not save livestream settings.'));
    } finally {
      setBusy(false);
    }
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
  return (
    <form
      className="livestream-form"
      onSubmit={(event) => {
        void submit(event);
      }}
      noValidate
    >
      <label htmlFor="livestream-url">Stream URL</label>
      <input
        id="livestream-url"
        type="url"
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
      <p id="livestream-hint">
        YouTube video links play on the website. Other links open on their original website.
      </p>
      {urlError && (
        <p id="livestream-url-error" className="error" role="alert">
          {urlError}
        </p>
      )}
      <label className="livestream-toggle">
        <input
          type="checkbox"
          checked={values.enabled}
          disabled={busy}
          onChange={(event) => {
            setValues({ ...values, enabled: event.target.checked });
            setUrlError(null);
          }}
        />
        <span>
          Show the livestream
          <span>Turn this off to hide the player while keeping the link.</span>
        </span>
      </label>
      <button className="btn" type="submit" disabled={busy}>
        {busy ? 'Saving…' : 'Save livestream settings'}
      </button>
    </form>
  );
}
