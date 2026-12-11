import { type FeedReaction, type FeedComment, REACTIONS, setCommentReaction } from '../api/feed';
import { useState } from 'react';
import { toast } from 'sonner';
import { errorMessage } from '../../../common/lib/errors';

const emptyCounts = (): Record<FeedReaction, number> => ({
  LIKE: 0,
  LOVE: 0,
  PRAY: 0,
  CELEBRATE: 0,
  LAUGH: 0,
});

/** A small "React" control under a comment, with the reactions it already has. */
export function CommentReactions({
  comment,
  onChange,
}: {
  comment: FeedComment;
  onChange: (patch: Pick<FeedComment, 'reactionCounts' | 'myReaction'>) => void;
}) {
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const counts = comment.reactionCounts ?? emptyCounts();
  const mine = comment.myReaction ?? null;
  const used = REACTIONS.filter((reaction) => counts[reaction.type] > 0);
  const total = used.reduce((sum, reaction) => sum + counts[reaction.type], 0);
  const chosen = REACTIONS.find((reaction) => reaction.type === mine);

  async function react(type: FeedReaction) {
    if (busy) return;
    setOpen(false);
    const next = mine === type ? null : type;
    const updated = { ...counts };
    if (mine) updated[mine] = Math.max(0, updated[mine] - 1);
    if (next) updated[next] += 1;
    const previous = { reactionCounts: counts, myReaction: mine };
    onChange({ reactionCounts: updated, myReaction: next });
    setBusy(true);
    try {
      await setCommentReaction(comment.id, next);
    } catch (failure) {
      onChange(previous);
      toast.error(errorMessage(failure, 'Your reaction could not be saved.'));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div
      className="comment-reactions"
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false);
      }}
      onKeyDown={(event) => {
        if (event.key === 'Escape') setOpen(false);
      }}
    >
      <button
        className={`comment-react${chosen ? ' is-chosen' : ''}`}
        type="button"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
      >
        {chosen ? (
          <>
            <span aria-hidden="true">{chosen.emoji}</span>
            <span style={{ color: chosen.colour }}>{chosen.done}</span>
          </>
        ) : (
          'React'
        )}
      </button>
      {total > 0 && (
        <span
          className="comment-reaction-summary"
          aria-label={`${total} ${total === 1 ? 'reaction' : 'reactions'}`}
        >
          <span aria-hidden="true">
            {used
              .slice(0, 3)
              .map((reaction) => reaction.emoji)
              .join('')}
          </span>
          {total}
        </span>
      )}
      {open && (
        <div className="comment-reaction-menu" role="group" aria-label="Reactions">
          {REACTIONS.map(({ type, emoji, label }) => (
            <button
              key={type}
              type="button"
              aria-label={label}
              title={label}
              aria-pressed={mine === type}
              disabled={busy}
              onClick={() => {
                void react(type);
              }}
            >
              {emoji}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
