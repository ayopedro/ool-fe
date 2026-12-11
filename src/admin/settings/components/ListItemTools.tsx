import { ArrowDown, ArrowUp, Trash2 } from 'lucide-react';

type Props = {
  index: number;
  count: number;
  removeLabel: string;
  onMove: (by: number) => void;
  onRemove: () => void;
};

/** Move up, move down and remove buttons for one entry in a settings list. */
export function ListItemTools({ index, count, removeLabel, onMove, onRemove }: Props) {
  return (
    <div className="church-settings-account-tools">
      <button type="button" aria-label="Move up" disabled={index === 0} onClick={() => onMove(-1)}>
        <ArrowUp size={15} aria-hidden="true" />
      </button>
      <button
        type="button"
        aria-label="Move down"
        disabled={index === count - 1}
        onClick={() => onMove(1)}
      >
        <ArrowDown size={15} aria-hidden="true" />
      </button>
      <button type="button" aria-label={removeLabel} className="is-danger" onClick={onRemove}>
        <Trash2 size={15} aria-hidden="true" />
      </button>
    </div>
  );
}
