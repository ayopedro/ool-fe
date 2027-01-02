import type { ReactNode } from 'react';
import type { UseFormRegisterReturn } from 'react-hook-form';
import { MONTHS } from '../members/birthday';
import { FormError } from './FormError';
import './BirthdayPicker.css';

/** Month and day dropdowns for a birthday: no year is asked for. */
export function BirthdayPicker({
  id,
  label,
  month,
  day,
  error,
  hint,
  disabled,
}: {
  id: string;
  label: ReactNode;
  month: UseFormRegisterReturn;
  day: UseFormRegisterReturn;
  error?: string;
  hint?: string;
  disabled?: boolean;
}) {
  const describedBy = [hint && `${id}-hint`, error && `${id}-error`].filter(Boolean).join(' ');
  return (
    <fieldset
      className="birthday-picker"
      disabled={disabled}
      aria-invalid={Boolean(error)}
      aria-describedby={describedBy || undefined}
    >
      <legend>{label}</legend>
      <div className="birthday-picker-fields">
        <label>
          <span className="sr-only">Day</span>
          <select {...day} aria-invalid={Boolean(error)}>
            <option value="">Day</option>
            {Array.from({ length: 31 }, (_, index) => index + 1).map((value) => (
              <option key={value} value={value}>
                {value}
              </option>
            ))}
          </select>
        </label>
        <label>
          <span className="sr-only">Month</span>
          <select {...month} aria-invalid={Boolean(error)}>
            <option value="">Month</option>
            {MONTHS.map((name, index) => (
              <option key={name} value={index + 1}>
                {name}
              </option>
            ))}
          </select>
        </label>
      </div>
      {hint && <small id={`${id}-hint`}>{hint}</small>}
      <FormError id={`${id}-error`} message={error} />
    </fieldset>
  );
}
