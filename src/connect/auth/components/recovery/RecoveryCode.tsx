import { EmailCodeStep } from '../EmailCodeStep';
import type { RecoveryState } from '../../usePasswordRecovery';

/** Step two: the code emailed to them. */
export function RecoveryCode({ recovery }: { recovery: RecoveryState }) {
  return (
    <EmailCodeStep
      title="Enter a recovery code"
      headingRef={recovery.heading}
      email={recovery.email}
      codeLabel="Recovery code"
      errorId="recovery-code-error"
      control={recovery.control}
      error={recovery.errors.code?.message}
      busy={recovery.busy}
      resendIn={recovery.resendIn}
      onResend={() => void recovery.resend()}
      backLabel="Back to email"
      onBack={() => recovery.setStep(1)}
    />
  );
}
