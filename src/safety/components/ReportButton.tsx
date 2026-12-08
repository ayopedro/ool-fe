import { useState } from 'react';
import { toast } from 'sonner';
import { Flag } from 'lucide-react';
import { Modal } from '../../components/Modal';
import { blockMember, REPORT_REASONS, sendReport } from '../api/safety';
import type { ReportKind, ReportReason } from '../api/safety';
import { errorMessage } from '../../lib/errors';
import './safety.css';

const SUBJECTS: Record<ReportKind, string> = {
  MEMBER_POST: 'post',
  FEED_COMMENT: 'comment',
  FELLOWSHIP_POST: 'post',
  GROUP_POST: 'post',
  DEPARTMENT_POST: 'post',
  MEMBER: 'person',
};

/**
 * A flag that reports a post, comment or person to the church team, with the
 * option of blocking the person as well. Leave `author` out for your own posts.
 */
export function ReportButton({
  kind,
  id,
  author,
  className = 'report-button',
  onBlocked,
}: {
  kind: ReportKind;
  id: string;
  /** Who wrote it (or who it is), so they can be blocked too. */
  author?: { memberId?: string | null; displayName: string } | null;
  className?: string;
  /** After blocking, so the page can hide their posts straight away. */
  onBlocked?: (memberId: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const subject = SUBJECTS[kind];
  const label =
    kind === 'MEMBER' ? `Report ${author?.displayName ?? 'this person'}` : `Report this ${subject}`;
  return (
    <>
      <button
        className={className}
        type="button"
        aria-label={label}
        title={label}
        onClick={() => setOpen(true)}
      >
        <Flag size={15} aria-hidden="true" />
        {kind === 'MEMBER' && <span>Report</span>}
      </button>
      {open && (
        <ReportDialog
          kind={kind}
          id={id}
          author={author}
          onClose={() => setOpen(false)}
          onBlocked={onBlocked}
        />
      )}
    </>
  );
}

function ReportDialog({
  kind,
  id,
  author,
  onClose,
  onBlocked,
}: {
  kind: ReportKind;
  id: string;
  author?: { memberId?: string | null; displayName: string } | null;
  onClose: () => void;
  onBlocked?: (memberId: string) => void;
}) {
  const [reason, setReason] = useState<ReportReason | null>(null);
  const [note, setNote] = useState('');
  const [block, setBlock] = useState(false);
  const [busy, setBusy] = useState(false);
  const subject = SUBJECTS[kind];
  const blockable = Boolean(author?.memberId);

  async function submit() {
    if (!reason || busy) return;
    setBusy(true);
    try {
      const result = await sendReport(kind, id, reason, note);
      if (block && author?.memberId) {
        await blockMember(author.memberId);
        onBlocked?.(author.memberId);
      }
      toast.success(
        result.alreadyReported
          ? 'You’ve already reported this. The church team will look at it.'
          : 'Thank you. The church team will look at it.',
      );
      onClose();
    } catch (failure) {
      toast.error(errorMessage(failure, 'The report could not be sent.'));
    } finally {
      setBusy(false);
    }
  }

  return (
    <Modal
      open
      title={
        kind === 'MEMBER'
          ? `Report ${author?.displayName ?? 'this person'}`
          : `Report this ${subject}`
      }
      description="Your report goes to the church team, not to the person. They will look at it within a day."
      onClose={onClose}
      footer={
        <>
          <button className="btn btn-ghost btn-small" type="button" onClick={onClose}>
            Cancel
          </button>
          <button
            className="btn btn-small"
            type="button"
            disabled={!reason || busy}
            onClick={() => {
              void submit();
            }}
          >
            {busy ? 'Sending…' : 'Send report'}
          </button>
        </>
      }
    >
      <fieldset className="report-reasons">
        <legend>What&rsquo;s wrong with it?</legend>
        {REPORT_REASONS.map((item) => (
          <label key={item.value}>
            <input
              type="radio"
              name="report-reason"
              value={item.value}
              checked={reason === item.value}
              onChange={() => setReason(item.value)}
            />
            {item.label}
          </label>
        ))}
      </fieldset>
      <label className="report-note">
        Anything else the team should know? <span className="prayer-optional">Optional</span>
        <textarea
          rows={3}
          maxLength={1000}
          value={note}
          onChange={(event) => setNote(event.target.value)}
        />
      </label>
      {blockable && (
        <label className="report-block">
          <input
            type="checkbox"
            checked={block}
            onChange={(event) => setBlock(event.target.checked)}
          />
          <span>
            <strong>Also block {author!.displayName}</strong>
            <small>You won&rsquo;t see their posts or comments. They aren&rsquo;t told.</small>
          </span>
        </label>
      )}
    </Modal>
  );
}
