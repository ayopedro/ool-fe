import type { Ref } from 'react';
import { type Control, Controller, type FieldValues, type Path } from 'react-hook-form';
import { ArrowLeft } from 'lucide-react';
import { FormError } from '../../../common/components/FormError';
import { CodeInput } from './CodeInput';
import { ResendCode } from './ResendCode';

/**
 * The step where they type the code we emailed, with resending and a way back. Signing up and
 * resetting a password both use it; their forms have a `code` field.
 */
export function EmailCodeStep<T extends FieldValues & { code: string }>({
  title,
  headingRef,
  email,
  codeLabel,
  errorId,
  control,
  error,
  busy,
  resendIn,
  onResend,
  backLabel,
  onBack,
}: {
  title: string;
  headingRef: Ref<HTMLHeadingElement>;
  email: string;
  codeLabel: string;
  errorId: string;
  control: Control<T>;
  error?: string;
  busy: boolean;
  resendIn: number;
  onResend: () => void;
  backLabel: string;
  onBack: () => void;
}) {
  return (
    <>
      <div>
        <h2 ref={headingRef} tabIndex={-1}>
          {title}
        </h2>
        <p>If eligible, a code has been sent to {email.trim()}.</p>
      </div>
      <Controller
        control={control}
        name={'code' as Path<T>}
        render={({ field }) => (
          <CodeInput
            label={codeLabel}
            value={field.value}
            onChange={field.onChange}
            onBlur={field.onBlur}
            invalid={Boolean(error)}
            describedBy={error ? errorId : undefined}
            autoFocus
          />
        )}
      />
      <FormError id={errorId} message={error} />
      <button className="btn" disabled={busy}>
        {busy ? 'Verifying…' : 'Verify code'}
      </button>
      <ResendCode busy={busy} resendIn={resendIn} onResend={onResend} />
      <button className="signup-back" type="button" disabled={busy} onClick={onBack}>
        <ArrowLeft size={16} aria-hidden="true" /> {backLabel}
      </button>
    </>
  );
}
