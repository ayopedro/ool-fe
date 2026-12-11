import { type AdminReport, resolveReport, OUTCOME_LABELS } from '../../../common/safety/api/safety';
import { useState } from 'react';
import { toast } from 'sonner';
import { errorMessage } from '../../../common/lib/errors';
import { Modal } from '../../../common/components/Modal';

export function ResolveDialog({
  report,
  canSuspend,
  onClose,
  onDone,
}: {
  report: AdminReport;
  canSuspend: boolean;
  onClose: () => void;
  onDone: () => void;
}) {
  const removable = report.kind !== 'MEMBER' && report.contentExists;
  const person = report.reported;
  const suspendable =
    canSuspend && Boolean(person) && !person!.suspended && !person!.deleted && !person!.admin;
  const [remove, setRemove] = useState(removable);
  const [suspend, setSuspend] = useState(false);
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);
  const action =
    remove && suspend
      ? 'Remove and suspend'
      : remove
        ? 'Remove it'
        : suspend
          ? `Suspend ${person?.displayName}`
          : 'Dismiss report';

  async function submit() {
    if (busy) return;
    setBusy(true);
    try {
      const result = await resolveReport(report.id, { removeContent: remove, suspend, note });
      toast.success(
        `${OUTCOME_LABELS[result.outcome]}.${result.resolved > 1 ? ` ${result.resolved} reports closed.` : ''}`,
      );
      onDone();
    } catch (failure) {
      toast.error(errorMessage(failure, 'The report could not be updated.'));
    } finally {
      setBusy(false);
    }
  }

  return (
    <Modal
      open
      title="Deal with this report"
      description="Choose what to do. With nothing ticked, the report is dismissed. Every open report of the same thing is closed with it."
      onClose={onClose}
      footer={
        <>
          <button className="btn btn-ghost btn-small" type="button" onClick={onClose}>
            Cancel
          </button>
          <button
            className="btn btn-small"
            type="button"
            disabled={busy}
            onClick={() => {
              void submit();
            }}
          >
            {busy ? 'Saving…' : action}
          </button>
        </>
      }
    >
      <blockquote className="report-quote">{report.snapshot}</blockquote>
      <div className="report-reasons">
        {removable && (
          <label className="report-block">
            <input
              type="checkbox"
              checked={remove}
              onChange={(event) => setRemove(event.target.checked)}
            />
            <span>
              <strong>Delete the {report.kind === 'FEED_COMMENT' ? 'comment' : 'post'}</strong>
              <small>Replies to it go too. This cannot be undone.</small>
            </span>
          </label>
        )}
        {suspendable && (
          <label className="report-block">
            <input
              type="checkbox"
              checked={suspend}
              onChange={(event) => setSuspend(event.target.checked)}
            />
            <span>
              <strong>Suspend {person!.displayName}</strong>
              <small>
                They are signed out everywhere and can&rsquo;t sign in until reinstated from
                Members.
              </small>
            </span>
          </label>
        )}
        {person && !canSuspend && (
          <p className="report-meta">Suspending someone needs the Suspend members permission.</p>
        )}
        {person?.admin && (
          <p className="report-meta">
            {person.displayName} is an admin, so can&rsquo;t be suspended here.
          </p>
        )}
      </div>
      <label className="report-note">
        Note for the record <span className="prayer-optional">Optional</span>
        <textarea
          rows={3}
          maxLength={1000}
          value={note}
          onChange={(event) => setNote(event.target.value)}
        />
      </label>
    </Modal>
  );
}
