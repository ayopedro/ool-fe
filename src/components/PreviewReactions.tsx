import './PreviewInteractions.css';

export type Reaction = { emoji: string; label: string };

export function PreviewReactions({
  reactions,
  selected,
  onChange,
}: {
  reactions: Reaction[];
  selected: string | null;
  onChange: (reaction: string | null) => void;
}) {
  return (
    <div className="preview-reactions" role="group" aria-label="Preview reactions">
      {reactions.map((reaction) => (
        <button
          key={reaction.label}
          type="button"
          aria-pressed={selected === reaction.label}
          onClick={() => onChange(selected === reaction.label ? null : reaction.label)}
        >
          <span aria-hidden="true">{reaction.emoji}</span> {reaction.label}
        </button>
      ))}
    </div>
  );
}
