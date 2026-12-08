import { useRef } from 'react';
import type { ClipboardEvent, KeyboardEvent } from 'react';

const LENGTH = 6;

/** Six single-digit boxes that behave like one field: typing advances, backspace goes back, pasting fills them all. */
export function CodeInput({
  value,
  onChange,
  onBlur,
  label,
  invalid,
  describedBy,
  autoFocus,
  disabled,
}: {
  value: string;
  onChange: (value: string) => void;
  onBlur?: () => void;
  label: string;
  invalid?: boolean;
  describedBy?: string;
  autoFocus?: boolean;
  disabled?: boolean;
}) {
  const inputs = useRef<(HTMLInputElement | null)[]>([]);
  const digits = Array.from({ length: LENGTH }, (_, index) => value[index] ?? '');

  function focus(index: number) {
    const target = inputs.current[Math.max(0, Math.min(LENGTH - 1, index))];
    target?.focus();
    target?.select();
  }

  function fill(from: number, text: string) {
    const incoming = text.replace(/\D/g, '');
    if (!incoming) return;
    const next = digits.slice();
    let index = from;
    for (const digit of incoming) {
      if (index >= LENGTH) break;
      next[index++] = digit;
    }
    onChange(next.join('').slice(0, LENGTH));
    focus(index >= LENGTH ? LENGTH - 1 : index);
  }

  function handleKey(event: KeyboardEvent<HTMLInputElement>, index: number) {
    if (event.key === 'Backspace') {
      event.preventDefault();
      const next = digits.slice();
      if (next[index]) next[index] = '';
      else if (index > 0) {
        next[index - 1] = '';
        focus(index - 1);
      }
      onChange(next.join('').replace(/\s/g, ''));
      return;
    }
    if (event.key === 'ArrowLeft') {
      event.preventDefault();
      focus(index - 1);
    }
    if (event.key === 'ArrowRight') {
      event.preventDefault();
      focus(index + 1);
    }
  }

  function handlePaste(event: ClipboardEvent<HTMLInputElement>, index: number) {
    event.preventDefault();
    fill(index, event.clipboardData.getData('text'));
  }

  return (
    <fieldset className="code-input" aria-describedby={describedBy} disabled={disabled}>
      <legend>{label}</legend>
      <div className="code-input-boxes">
        {digits.map((digit, index) => (
          <input
            key={index}
            ref={(element) => {
              inputs.current[index] = element;
            }}
            value={digit}
            onChange={(event) => {
              const text = event.target.value;
              if (text.length > 1)
                fill(index, text); // autofill or typing over a digit
              else if (/^\d$/.test(text)) fill(index, text);
              else if (text === '')
                onChange(
                  digits.map((entry, position) => (position === index ? '' : entry)).join(''),
                );
            }}
            onKeyDown={(event) => handleKey(event, index)}
            onPaste={(event) => handlePaste(event, index)}
            onFocus={(event) => event.target.select()}
            onBlur={onBlur}
            inputMode="numeric"
            pattern="[0-9]*"
            maxLength={index === 0 ? LENGTH : 1}
            autoComplete={index === 0 ? 'one-time-code' : 'off'}
            autoFocus={autoFocus && index === 0}
            aria-label={`Digit ${index + 1} of ${LENGTH}`}
            aria-invalid={invalid}
            required
          />
        ))}
      </div>
    </fieldset>
  );
}
