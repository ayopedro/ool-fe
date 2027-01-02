import type { ReactNode } from 'react';
import './Switch.css';

/** An on/off setting: the label and hint on the left, the switch on the right. */
export function Switch({
  label,
  hint,
  checked,
  disabled,
  onChange,
  strong,
}: {
  label: ReactNode;
  hint?: ReactNode;
  checked: boolean;
  disabled?: boolean;
  onChange: (checked: boolean) => void;
  /** The switch that governs the ones under it. */
  strong?: boolean;
}) {
  return (
    <label
      className={`switch-row${strong ? ' is-strong' : ''}`}
      data-disabled={disabled || undefined}
    >
      <span className="switch-text">
        <strong>{label}</strong>
        {hint && <small>{hint}</small>}
      </span>
      <input
        type="checkbox"
        role="switch"
        checked={checked}
        disabled={disabled}
        onChange={(event) => onChange(event.target.checked)}
      />
      <span className="switch-track" aria-hidden="true" />
    </label>
  );
}
