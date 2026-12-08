import { Link } from 'react-router-dom';
import { ArrowLeft, LockKeyhole } from 'lucide-react';
import { usePasswordRecovery } from '../usePasswordRecovery';
import './Login.css';
import './SignUp.css';
import { AuthWelcome } from '../components/AuthWelcome';
import { RecoveryCode } from '../components/recovery/RecoveryCode';
import { RecoveryEmail } from '../components/recovery/RecoveryEmail';
import { RecoveryPassword } from '../components/recovery/RecoveryPassword';

export function PasswordRecovery() {
  const recovery = usePasswordRecovery();
  const { step } = recovery;

  return (
    <div className="auth">
      <AuthWelcome
        title="Let&rsquo;s get you back in."
        body="Reset your password and reconnect with your church family."
      />
      <main className="auth-card signup-card">
        <Link to="/login" className="auth-back">
          <ArrowLeft size={17} aria-hidden="true" /> Back to sign in
        </Link>
        <div className="auth-heading">
          <span className="auth-heading-icon">
            <LockKeyhole size={23} aria-hidden="true" />
          </span>
          <h1>Reset your password</h1>
          <p>We&rsquo;ll help you get back into your account.</p>
        </div>
        <form className="signup-step" onSubmit={recovery.onSubmit} noValidate>
          {step === 1 ? (
            <RecoveryEmail recovery={recovery} />
          ) : step === 2 ? (
            <RecoveryCode recovery={recovery} />
          ) : (
            <RecoveryPassword recovery={recovery} />
          )}
        </form>
      </main>
    </div>
  );
}
