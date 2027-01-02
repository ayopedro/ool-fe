import { type FeedReaction, type ReactableItem, reactionSummary } from '../api/feed';
import { useState, useRef, useEffect } from 'react';
import { reactions } from '../feedFormat';
import { ReactionsList } from './ReactionsList';
import { SmilePlus } from 'lucide-react';

export function ReactionPicker({
  item,
  busy,
  onReact,
}: {
  item: ReactableItem;
  busy: boolean;
  onReact: (reaction: FeedReaction) => void;
}) {
  const [open, setOpen] = useState(false);
  const [listOpen, setListOpen] = useState(false);
  const container = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const total = reactions.reduce((sum, reaction) => sum + item.reactionCounts[reaction.type], 0);
  const selected = reactions.find((reaction) => reaction.type === item.myReaction);

  useEffect(() => {
    if (!open) return;
    function dismiss(event: PointerEvent) {
      if (!(event.target instanceof Node) || container.current?.contains(event.target)) return;
      setOpen(false);
      // A tap elsewhere on the same post only closes the reactions; it doesn't open the post too.
      const post = container.current?.closest('article');
      if (!post?.contains(event.target)) return;
      const swallow = (click: MouseEvent) => {
        if (click.target instanceof Node && post.contains(click.target)) {
          click.stopPropagation();
          click.preventDefault();
        }
      };
      document.addEventListener('click', swallow, { capture: true, once: true });
      // If no click follows (the tap became a scroll), stop waiting for one.
      window.setTimeout(() => document.removeEventListener('click', swallow, true), 800);
    }
    document.addEventListener('pointerdown', dismiss);
    return () => document.removeEventListener('pointerdown', dismiss);
  }, [open]);

  return (
    <div
      className="member-feed-reaction-picker"
      ref={container}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false);
      }}
      onKeyDown={(event) => {
        if (event.key === 'Escape' && open) {
          event.preventDefault();
          setOpen(false);
          trigger.current?.focus();
        }
      }}
    >
      <button
        ref={trigger}
        className={`member-feed-reaction-trigger${selected ? ' is-reacted' : ''}`}
        type="button"
        aria-expanded={open}
        aria-label={`Choose a reaction, ${total} ${total === 1 ? 'reaction' : 'reactions'}${selected ? `, your reaction: ${selected.label}` : ''}`}
        title="Choose a reaction"
        onClick={() => setOpen(!open)}
      >
        {selected ? (
          <>
            <span aria-hidden="true">{selected.emoji}</span>
            <span className="member-feed-reaction-done" style={{ color: selected.colour }}>
              {selected.done}
            </span>
          </>
        ) : (
          <>
            <SmilePlus size={20} aria-hidden="true" />
            <span>React</span>
          </>
        )}
      </button>
      {total > 0 && (
        <button
          className="member-feed-reaction-summary"
          type="button"
          aria-label={`See who reacted, ${total} ${total === 1 ? 'reaction' : 'reactions'}`}
          onClick={() => setListOpen(true)}
        >
          <span className="member-feed-reaction-bubbles">
            {reactions
              .filter(({ type }) => item.reactionCounts[type] > 0)
              .sort((a, b) => item.reactionCounts[b.type] - item.reactionCounts[a.type])
              .slice(0, 3)
              .map(({ type, emoji }) => (
                <span key={type}>{emoji}</span>
              ))}
          </span>
          {reactionSummary(total, Boolean(selected))}
        </button>
      )}
      <ReactionsList item={item} open={listOpen} onClose={() => setListOpen(false)} />
      {open && (
        <div className="member-feed-reactions" role="group" aria-label="Reactions">
          {reactions.map(({ type, emoji, label }) => (
            <button
              className="member-feed-reaction"
              type="button"
              key={type}
              aria-label={`${label}, ${item.reactionCounts[type]} ${item.reactionCounts[type] === 1 ? 'reaction' : 'reactions'}`}
              aria-pressed={item.myReaction === type}
              disabled={busy}
              onClick={() => {
                trigger.current?.focus();
                setOpen(false);
                onReact(type);
              }}
            >
              <span aria-hidden="true">{emoji}</span>{' '}
              <span aria-hidden="true">{item.reactionCounts[type]}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
