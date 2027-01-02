import { useEffect, useRef, useState } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { toast } from 'sonner';
import { useNavigate } from 'react-router-dom';
import { errorMessage } from '../../common/lib/errors';
import { authRequest } from '../../common/auth/api/auth';
import { CODE_RESEND_SECONDS, useCountdown } from '../../common/hooks/useCountdown';
import { applyServerErrors, formErrorMessage } from '../../common/auth/formErrors';
import {
  codeField,
  emailField,
  newPasswordField,
  PASSWORD_CHANGED_NOTICE,
} from '../../common/auth/formSchemas';
import { useAuth } from '../../common/auth/useAuth';

type Values = { email: string; code: string; password: string };

/** Email, then the emailed code, then a new password; each step validates only its own field. */
export function usePasswordRecovery() {
  const { user, clearSession } = useAuth();
  const navigate = useNavigate();
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const schema = z.object({
    email: step === 1 ? emailField : z.string(),
    code: step === 2 ? codeField : z.string(),
    password: step === 3 ? newPasswordField : z.string(),
  });
  const {
    register,
    handleSubmit,
    control,
    setValue,
    setError: setFieldError,
    formState: { errors },
  } = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: { email: '', code: '', password: '' },
  });
  const email = useWatch({ control, name: 'email' });
  const [token, setToken] = useState('');
  const [busy, setBusy] = useState(false);
  // Each request for a code starts a wait before the next, matching the API's.
  const resendWait = useCountdown();
  const heading = useRef<HTMLHeadingElement>(null);
  const initial = useRef(true);

  useEffect(() => {
    if (initial.current) {
      initial.current = false;
      return;
    }
    heading.current?.focus();
  }, [step]);

  // skipSend: "I already have a code" (say, one an admin sent): check the email, send no other.
  async function submit({ email, code, password }: Values, skipSend = false) {
    if (busy) return;
    setBusy(true);
    try {
      if (step === 1) {
        if (!skipSend) {
          await authRequest('password/forgot', { email: email.trim() });
          resendWait.start(CODE_RESEND_SECONDS);
        }
        setStep(2);
      } else if (step === 2) {
        const result = await authRequest<{ token: string }>('password/verify', {
          email: email.trim(),
          code,
        });
        setToken(result.token);
        setStep(3);
      } else {
        await authRequest('password/reset', { token, password });
        // The API ends every session for this account, including this device's.
        if (user?.email.toLowerCase() === email.trim().toLowerCase()) clearSession();
        setToken('');
        setValue('password', '');
        navigate('/login', { replace: true, state: { notice: PASSWORD_CHANGED_NOTICE } });
      }
    } catch (failure) {
      const fields: (keyof Values)[] =
        step === 1 ? ['email'] : step === 2 ? ['code'] : ['password'];
      applyServerErrors(failure, fields, setFieldError);
      toast.error(formErrorMessage(failure, 'Something went wrong. Please try again.', fields));
    } finally {
      setBusy(false);
    }
  }

  async function resend() {
    if (busy || resendWait.remaining) return;
    setBusy(true);
    try {
      await authRequest('password/forgot', { email: email.trim() });
      resendWait.start(CODE_RESEND_SECONDS);
      toast.success('If this email is eligible, a recovery code will be sent.');
    } catch (failure) {
      toast.error(errorMessage(failure, 'Could not request a code. Please try again.'));
    } finally {
      setBusy(false);
    }
  }

  return {
    step,
    setStep,
    busy,
    email,
    heading,
    register,
    control,
    errors,
    onSubmit: handleSubmit((values) => submit(values)),
    onHaveCode: handleSubmit((values) => submit(values, true)),
    resend,
    resendIn: resendWait.remaining,
  };
}

export type RecoveryState = ReturnType<typeof usePasswordRecovery>;
