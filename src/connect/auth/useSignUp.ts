import { useEffect, useRef, useState } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { toast } from 'sonner';
import { useSearchParams } from 'react-router-dom';
import { authRequest } from '../../common/auth/api/auth';
import { CODE_RESEND_SECONDS, useCountdown } from '../../common/hooks/useCountdown';
import {
  codeField,
  emailField,
  firstNameField,
  lastNameField,
  newPasswordField,
} from '../../common/auth/formSchemas';
import { applyServerErrors, formErrorMessage } from '../../common/auth/formErrors';
import { errorMessage } from '../../common/lib/errors';

/** 1: details, 2: the emailed code, 3: a password, 4: done. */
type Step = 1 | 2 | 3 | 4;

/** Only the fields on the current step are checked. */
function signUpSchema(step: Step, verifyOnly: boolean) {
  return z.object({
    firstName: step === 1 && !verifyOnly ? firstNameField : z.string(),
    lastName: step === 1 && !verifyOnly ? lastNameField : z.string(),
    email: step === 1 ? emailField : z.string(),
    code: step === 2 ? codeField : z.string(),
    password: step === 3 ? newPasswordField : z.string(),
    acceptTerms:
      step === 1 && !verifyOnly
        ? z
            .boolean()
            .refine(Boolean, 'Please confirm you’re 15 or older and agree to the terms of use')
        : z.boolean(),
  });
}

type Values = z.infer<ReturnType<typeof signUpSchema>>;

/**
 * Creating an account, or (with ?verify=1) only verifying an email address:
 * details, then a code, then a password.
 */
export function useSignUp() {
  const [params] = useSearchParams();
  const verifyOnly = params.get('verify') === '1';
  const [step, setStep] = useState<Step>(1);
  const form = useForm<Values>({
    resolver: zodResolver(signUpSchema(step, verifyOnly)),
    defaultValues: {
      firstName: '',
      lastName: '',
      email: params.get('email')?.trim().slice(0, 320) ?? '',
      code: '',
      password: '',
      acceptTerms: false,
    },
  });
  const email = useWatch({ control: form.control, name: 'email' });
  const [token, setToken] = useState('');
  const [busy, setBusy] = useState(false);
  // Each request for a code starts a wait before the next, matching the API's.
  const resendWait = useCountdown();
  const [completion, setCompletion] = useState<'verified' | 'created'>('verified');
  const stepHeading = useRef<HTMLHeadingElement>(null);
  const firstRender = useRef(true);

  // Move focus to each new step's heading, but not on arrival.
  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    stepHeading.current?.focus();
  }, [step]);

  async function details(values: Values) {
    if (verifyOnly) {
      await authRequest('email-verification/request', { email: values.email.trim() });
    } else {
      await authRequest('signup', {
        firstName: values.firstName.trim(),
        lastName: values.lastName.trim(),
        email: values.email.trim(),
        acceptTerms: values.acceptTerms,
      });
    }
    resendWait.start(CODE_RESEND_SECONDS);
    setStep(2);
  }

  async function verify(values: Values) {
    const result = await authRequest<{ token: string } | null>('email-verification/confirm', {
      email: values.email.trim(),
      code: values.code,
    });
    if (result?.token) {
      setToken(result.token);
      setStep(3);
    } else {
      setCompletion('verified');
      toast.success('Your email is verified.');
      setStep(4);
    }
  }

  async function createAccount(values: Values) {
    await authRequest('signup/complete', { token, password: values.password });
    form.setValue('password', '');
    setToken('');
    setCompletion('created');
    toast.success('Your account is ready.');
    setStep(4);
  }

  async function submit(values: Values) {
    if (busy) return;
    setBusy(true);
    try {
      if (step === 1) await details(values);
      else if (step === 2) await verify(values);
      else if (step === 3) await createAccount(values);
    } catch (failure) {
      const fields: (keyof Values)[] =
        step === 1
          ? verifyOnly
            ? ['email']
            : ['firstName', 'lastName', 'email', 'acceptTerms']
          : step === 2
            ? ['code']
            : ['password'];
      applyServerErrors(failure, fields, form.setError);
      toast.error(formErrorMessage(failure, 'Something went wrong. Please try again.', fields));
    } finally {
      setBusy(false);
    }
  }

  async function resend() {
    if (busy || resendWait.remaining) return;
    setBusy(true);
    try {
      await authRequest('email-verification/request', { email: email.trim() });
      resendWait.start(CODE_RESEND_SECONDS);
      toast.success('If this email is eligible, a verification code will be sent.');
    } catch (failure) {
      toast.error(errorMessage(failure, 'Could not request a code. Please try again.'));
    } finally {
      setBusy(false);
    }
  }

  return {
    verifyOnly,
    step,
    setStep,
    form,
    email,
    busy,
    completion,
    stepHeading,
    submit: form.handleSubmit(submit),
    resend,
    resendIn: resendWait.remaining,
  };
}

export type SignUpState = ReturnType<typeof useSignUp>;
