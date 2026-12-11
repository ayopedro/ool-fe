import type { ReactNode } from 'react';
import { X } from 'lucide-react';

type Props = {
  legend: string;
  items: string[];
  labelFor?: (item: string) => string;
  onRemove: (item: string) => void;
  /** The input and button for adding another. */
  children: ReactNode;
};

/** A rota's roles or dates as removable chips. */
export function RosterChips({
  legend,
  items,
  labelFor = (item) => item,
  onRemove,
  children,
}: Props) {
  return (
    <fieldset>
      <legend>{legend}</legend>
      <ul className="dept-roster-chips">
        {items.map((item) => (
          <li key={item}>
            {labelFor(item)}
            <button
              type="button"
              aria-label={`Remove ${labelFor(item)}`}
              onClick={() => onRemove(item)}
            >
              <X size={13} aria-hidden="true" />
            </button>
          </li>
        ))}
      </ul>
      <span className="dept-roster-add">{children}</span>
    </fieldset>
  );
}
