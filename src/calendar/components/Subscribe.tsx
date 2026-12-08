import { useConfirmation } from '../../components/useConfirmation';
import { useState } from 'react';
import { useLoad } from '../../hooks/useLoad';
import {
  getFeedToken,
  feedLinks,
  personalFeedPath,
  publicFeedPath,
  resetFeedToken,
} from '../api/calendar';
import { toast } from 'sonner';
import { errorMessage } from '../../lib/errors';
import { CalendarPlus, Copy } from 'lucide-react';
import { Loading } from '../../components/Loading';

/** Add the calendar to Google, Apple or Outlook. Members get a private link that includes their own meetings. */
export function Subscribe({ portal }: { portal: boolean }) {
  const confirm = useConfirmation();
  const [open, setOpen] = useState(false);
  const feed = useLoad(
    ['calendar', 'feed-token'],
    getFeedToken,
    'Your calendar link could not be loaded.',
    { enabled: open && portal },
  );
  const token = feed.data?.token ?? null;
  const { error } = feed;
  const [busy, setBusy] = useState(false);

  let links: ReturnType<typeof feedLinks> | null = null;
  try {
    links = portal
      ? token
        ? feedLinks(personalFeedPath(token))
        : null
      : feedLinks(publicFeedPath);
  } catch {
    links = null;
  }

  async function copy() {
    if (!links) return;
    try {
      await navigator.clipboard.writeText(links.https);
      toast.success('Calendar link copied.');
    } catch {
      toast.error('Copy the link from the box instead.');
    }
  }

  async function reset() {
    if (
      busy ||
      !(await confirm({
        message:
          'Make a new private link? Calendars using the old link will stop updating until you add the new one.',
        confirmLabel: 'Make a new link',
      }))
    )
      return;
    setBusy(true);
    try {
      feed.setData(await resetFeedToken());
      toast.success('New calendar link made.');
    } catch (failure) {
      toast.error(errorMessage(failure, 'Could not make a new link.'));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="calendar-subscribe">
      <button
        type="button"
        className="btn btn-small"
        aria-expanded={open}
        aria-label="Add to my calendar"
        onClick={() => setOpen(!open)}
      >
        <CalendarPlus size={16} aria-hidden="true" />
        <span className="calendar-subscribe-full">Add to my calendar</span>
        <span className="calendar-subscribe-short" aria-hidden="true">
          Add
        </span>
      </button>
      {open && (
        <div className="calendar-subscribe-panel">
          <p>
            {portal
              ? 'Your private calendar has church events plus your departments, groups and fellowship. It updates by itself.'
              : 'Subscribe once and church events appear in your calendar app, kept up to date.'}
          </p>
          {error ? (
            <p role="alert">{error}</p>
          ) : !links ? (
            <Loading>Getting your link…</Loading>
          ) : (
            <>
              <div className="calendar-subscribe-apps">
                <a
                  className="btn btn-small btn-ghost"
                  href={links.google}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Google Calendar
                </a>
                <a className="btn btn-small btn-ghost" href={links.webcal}>
                  Apple Calendar
                </a>
                <a
                  className="btn btn-small btn-ghost"
                  href={links.outlook}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Outlook
                </a>
              </div>
              <label className="calendar-subscribe-link">
                Or copy the link
                <span>
                  <input readOnly value={links.https} onFocus={(event) => event.target.select()} />
                  <button
                    type="button"
                    className="calendar-icon-button"
                    aria-label="Copy link"
                    onClick={() => {
                      void copy();
                    }}
                  >
                    <Copy size={16} aria-hidden="true" />
                  </button>
                </span>
              </label>
              {portal && (
                <p className="calendar-subscribe-note">
                  Keep this link to yourself: anyone with it can see your calendar.{' '}
                  <button
                    type="button"
                    className="calendar-link-button"
                    disabled={busy}
                    onClick={() => {
                      void reset();
                    }}
                  >
                    Make a new link
                  </button>
                </p>
              )}
            </>
          )}
        </div>
      )}
    </div>
  );
}
