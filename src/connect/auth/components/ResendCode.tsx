import { formatWait } from '../../../common/hooks/useCountdown';

/** "Resend code", or how long until it can be asked for again. */
export function ResendCode({
  busy,
  resendIn,
  onResend,
}: {
  busy: boolean;
  resendIn: number;
  onResend: () => void;
}) {
  const waiting = resendIn > 0;
  return (
    <button
      className="signup-back"
      type="button"
      disabled={busy || waiting}
      onClick={onResend}
      // Read once when focused, not every second.
      aria-label={waiting ? `Resend code, available in ${resendIn} seconds` : undefined}
    >
      {waiting ? (
        // One span, so the button's gap (meant for icons) doesn't split the words.
        <span>
          Resend code in <span className="resend-wait">{formatWait(resendIn)}</span>
        </span>
      ) : (
        'Resend code'
      )}
    </button>
  );
}
