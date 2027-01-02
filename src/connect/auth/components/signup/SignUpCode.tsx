import type { SignUpState } from '../../useSignUp';
import { EmailCodeStep } from '../EmailCodeStep';

/** Step two: the code emailed to them. */
export function SignUpCode({ signUp }: { signUp: SignUpState }) {
  return (
    <EmailCodeStep
      title="Verify your email"
      headingRef={signUp.stepHeading}
      email={signUp.email}
      codeLabel="Verification code"
      errorId="signup-code-error"
      control={signUp.form.control}
      error={signUp.form.formState.errors.code?.message}
      busy={signUp.busy}
      resendIn={signUp.resendIn}
      onResend={() => void signUp.resend()}
      backLabel="Back to details"
      onBack={() => signUp.setStep(1)}
    />
  );
}
