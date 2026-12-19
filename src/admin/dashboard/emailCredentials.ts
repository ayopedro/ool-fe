import type { Credential, EmailSettingsValues } from '../auth/emailSettings';

/** The secrets each provider needs, when none are saved for it. */
export const CREDENTIALS = {
  smtp: ['username', 'password'],
  ses: ['accessKeyId', 'secretAccessKey'],
  resend: ['apiKey'],
  sendgrid: ['apiKey'],
} as const satisfies Record<EmailSettingsValues['provider'], readonly Credential[]>;

export const MISSING: Record<Credential, string> = {
  apiKey: 'an API key',
  username: 'an SMTP username',
  password: 'an SMTP password',
  accessKeyId: 'an access key ID',
  secretAccessKey: 'a secret access key',
};
