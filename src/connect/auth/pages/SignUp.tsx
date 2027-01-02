import { Link } from 'react-router-dom';
import { ArrowLeft, ArrowRight, CheckCircle2, UserRound } from 'lucide-react';
import { GoogleSignIn } from '../components/GoogleSignIn';
import { googleSignInEnabled } from '../googleConfig';
import { useAuth } from '../../../common/auth/useAuth';
import { useSignUp } from '../useSignUp';
import { AuthWelcome } from '../components/AuthWelcome';
import { SignUpDetails } from '../components/signup/SignUpDetails';
import { SignUpCode } from '../components/signup/SignUpCode';
import { SignUpPassword } from '../components/signup/SignUpPassword';
import './Login.css';
import './SignUp.css';

export function SignUp() {
  const { user, loading } = useAuth();
  const signUp = useSignUp();
  const { step, verifyOnly, completion } = signUp;

  return (
    <div className="auth">
      <AuthWelcome
        title="There&rsquo;s room for you here."
        body="One account to stay connected with your church family."
      />
      <main className="auth-card signup-card">
        <Link to="/login" className="auth-back">
          <ArrowLeft size={16} aria-hidden="true" /> Back to sign in
        </Link>
        <div className="auth-heading">
          <span className="auth-heading-icon">
            {step === 4 ? (
              <CheckCircle2 size={24} aria-hidden="true" />
            ) : (
              <UserRound size={24} aria-hidden="true" />
            )}
          </span>
          <h1>
            {step === 4
              ? completion === 'created'
                ? 'Your account is ready'
                : 'Email verified'
              : verifyOnly
                ? 'Verify your email'
                : 'Create an account'}
          </h1>
          <p>
            {step === 4
              ? 'Sign in to connect with your church community.'
              : 'Join your church community.'}
          </p>
        </div>
        {step === 1 && !verifyOnly && !loading && !user && googleSignInEnabled && (
          <>
            <GoogleSignIn />
            <div className="auth-separator">
              <span>or use email</span>
            </div>
          </>
        )}
        <form className="signup-step" onSubmit={signUp.submit} noValidate>
          {step === 1 ? (
            <SignUpDetails signUp={signUp} />
          ) : step === 2 ? (
            <SignUpCode signUp={signUp} />
          ) : step === 3 ? (
            <SignUpPassword signUp={signUp} />
          ) : (
            <div className="signup-complete">
              <h2 ref={signUp.stepHeading} tabIndex={-1}>
                Ready for the next step
              </h2>
              <p>Use your email and password to sign in.</p>
              <Link className="btn is-icon-end" to="/login">
                Sign in <ArrowRight size={16} aria-hidden="true" />
              </Link>
            </div>
          )}
        </form>
        {step !== 4 && (
          <p className="auth-preview-link auth-follow-up">
            Already have an account? <Link to="/login">Sign in</Link>
          </p>
        )}
      </main>
    </div>
  );
}
