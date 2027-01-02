import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { toast } from 'sonner';
import { Link } from 'react-router-dom';
import { emailField } from '../../../common/auth/formSchemas';
import { applyServerErrors, formErrorMessage } from '../../../common/auth/formErrors';
import { FormError } from '../../../common/components/FormError';
import { subscribe } from '../../../common/newsletter/api/newsletter';
import '../../../common/newsletter/pages/Newsletter.css';

export function Newsletter() {
  const schema = z.object({ email: emailField });
  type Values = z.infer<typeof schema>;
  const {
    register,
    handleSubmit,
    reset,
    setError: setFieldError,
    formState: { errors },
  } = useForm<Values>({ resolver: zodResolver(schema), defaultValues: { email: '' } });
  const [busy, setBusy] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  async function submit({ email }: Values) {
    if (busy) return;
    setBusy(true);
    try {
      await subscribe(email.trim());
      setSubmitted(true);
      toast.success('Subscription request received.');
    } catch (failure) {
      applyServerErrors(failure, ['email'], setFieldError);
      toast.error(formErrorMessage(failure, 'Something went wrong. Please try again.', ['email']));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="newsletter-page page-top">
      <Link className="link" to="/">
        ← Home
      </Link>
      <h1>Stay in touch</h1>
      <p className="newsletter-intro">
        Receive news and updates from Oasis of Life. You don&rsquo;t need an account to subscribe.
      </p>
      {submitted ? (
        <div className="newsletter-result" role="status">
          <h2>Check your inbox</h2>
          <p>
            If your address is eligible, we&rsquo;ll send a confirmation email. Follow its link to
            complete your subscription.
          </p>
          <button
            className="newsletter-text-button"
            type="button"
            onClick={() => {
              setSubmitted(false);
              reset();
            }}
          >
            Use another email address
          </button>
        </div>
      ) : (
        <form className="newsletter-form" onSubmit={handleSubmit(submit)} noValidate>
          <label>
            Email address
            <input
              placeholder="you@example.com"
              {...register('email')}
              aria-invalid={Boolean(errors.email)}
              aria-describedby={errors.email ? 'newsletter-email-error' : undefined}
              type="email"
              autoComplete="email"
              maxLength={320}
              required
            />
            <FormError id="newsletter-email-error" message={errors.email?.message} />
          </label>
          <p>
            We&rsquo;ll ask you to confirm by email. You can unsubscribe using the link in any
            newsletter.
          </p>
          <button className="btn" type="submit" disabled={busy}>
            {busy ? 'Submitting…' : 'Subscribe'}
          </button>
        </form>
      )}
    </div>
  );
}
