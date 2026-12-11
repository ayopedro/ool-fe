import { useEffect, useRef, useState } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from 'sonner';
import {
  type EmailSettings,
  type EmailSettingsValues,
  type NewsletterEmailSettings,
  emailSettingsSchema,
  canKeepCredential,
  redactCredentialErrors,
} from '../auth/emailSettings';
import { applyServerErrors, formErrorMessage } from '../../common/auth/formErrors';
import { ApiError } from '../../common/auth/api/auth';
import { useConfirmation } from '../../common/components/useConfirmation';
import { useLoad } from '../../common/hooks/useLoad';
import { errorMessage } from '../../common/lib/errors';
import { cancelCampaign } from '../../common/newsletter/api/newsletter';

const fields = [
  'from',
  'apiKey',
  'provider',
  'host',
  'port',
  'secure',
  'username',
  'password',
] as const;

function formValues(settings: EmailSettings): EmailSettingsValues {
  return {
    from: settings.from ?? '',
    apiKey: '',
    provider: settings.provider,
    host: settings.host ?? '',
    port: settings.port ?? 587,
    secure: settings.secure ?? false,
    username: '',
    password: '',
  };
}

type Settings = EmailSettings | NewsletterEmailSettings;

/** Loading, editing and saving one set of email delivery settings. */
export function useEmailSettingsForm(
  id: string,
  load: () => Promise<Settings>,
  save: (values: EmailSettingsValues) => Promise<Settings>,
) {
  const confirm = useConfirmation();
  const loaded = useLoad(['email-settings', id], load, 'Could not load email settings.');
  const { data: settings, setData: setSettings, error } = loaded;
  const [busy, setBusy] = useState(false);
  const [cancelling, setCancelling] = useState<string | null>(null);
  const [cancelError, setCancelError] = useState<string | null>(null);
  const form = useForm<EmailSettingsValues>({
    resolver: zodResolver(emailSettingsSchema),
    defaultValues: {
      from: '',
      apiKey: '',
      provider: 'resend',
      host: '',
      port: 587,
      secure: false,
      username: '',
      password: '',
    },
  });
  const { reset, setError: setFieldError } = form;
  const provider = useWatch({ control: form.control, name: 'provider' });

  // Fill the form once from the loaded settings; later refreshes (after a
  // conflict or a cancellation) mustn't wipe what's being typed.
  const filled = useRef(false);
  useEffect(() => {
    if (!settings || filled.current) return;
    filled.current = true;
    reset(formValues(settings));
  }, [settings, reset]);

  async function submit(values: EmailSettingsValues) {
    if (busy || !settings) return;
    let missingCredential = false;
    const requiredCredentials =
      values.provider === 'smtp' ? (['username', 'password'] as const) : (['apiKey'] as const);
    for (const credential of requiredCredentials) {
      if (!canKeepCredential(settings, values.provider, credential) && !values[credential].trim()) {
        setFieldError(credential, {
          type: 'required',
          message: `Enter ${credential === 'apiKey' ? 'an API key' : `an SMTP ${credential}`} to save this configuration.`,
        });
        missingCredential = true;
      }
    }
    if (missingCredential) return;
    setBusy(true);
    setCancelError(null);
    try {
      const saved = await save(values);
      setSettings(saved);
      reset(formValues(saved));
      toast.success('Email settings saved.');
    } catch (failure) {
      const safeFailure = redactCredentialErrors(failure, values);
      applyServerErrors(safeFailure, fields, setFieldError);
      toast.error(formErrorMessage(safeFailure, 'Could not save email settings.', fields));
      if (id === 'newsletter' && failure instanceof ApiError && failure.status === 409) {
        try {
          setSettings(await load());
        } catch {
          setCancelError(
            'Could not refresh blocking campaigns. Reload this page before trying again.',
          );
        }
      }
    } finally {
      setBusy(false);
    }
  }

  async function cancelBlockingCampaign(campaignId: string) {
    if (busy || cancelling) return;
    if (
      !(await confirm({
        message:
          'Cancel remaining deliveries for this campaign? This cannot be undone. Already accepted messages cannot be recalled, and unknown outcomes may already have been delivered and cannot be retried after cancellation.',
        confirmLabel: 'Cancel deliveries',
      }))
    )
      return;
    setCancelling(campaignId);
    setCancelError(null);
    try {
      await cancelCampaign(campaignId);
      toast.success('Cancellation requested.');
      try {
        setSettings(await load());
      } catch {
        setCancelError(
          'Cancellation was requested, but campaign status could not be refreshed. Reload this page before trying again.',
        );
      }
    } catch (failure) {
      setCancelError(
        errorMessage(failure, 'Could not cancel remaining deliveries. Please try again.'),
      );
      toast.error('Cancellation could not be confirmed. Check the guidance below.');
    } finally {
      setCancelling(null);
    }
  }

  const keeps = (credential: 'apiKey' | 'username' | 'password') =>
    settings ? canKeepCredential(settings, provider, credential) : false;

  return {
    id,
    settings,
    error,
    loading: !settings && !error,
    reload: loaded.reload,
    form,
    provider,
    busy,
    locked: busy || Boolean(cancelling),
    cancelling,
    cancelError,
    submit,
    cancelBlockingCampaign,
    saved: { apiKey: keeps('apiKey'), username: keeps('username'), password: keeps('password') },
  };
}

export type EmailSettingsFormState = ReturnType<typeof useEmailSettingsForm>;
