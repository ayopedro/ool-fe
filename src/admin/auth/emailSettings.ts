import { z } from 'zod';
import { authenticatedRequest } from '../../common/auth/session';
import { ApiError } from '../../common/auth/api/auth';
import { AWS_ACCESS_KEY_ID, AWS_REGION, sesPayload } from './sesSettings';

const providerSchema = z.enum(['resend', 'sendgrid', 'smtp', 'ses']);
const emailSettingsResponseSchema = z.object({
  source: z.enum(['saved', 'environment', 'none', 'reconfiguration_required']),
  provider: providerSchema,
  from: z.string().nullable(),
  apiKeyConfigured: z.boolean(),
  host: z.string().nullable(),
  port: z.number().int().nullable(),
  secure: z.boolean().nullable(),
  usernameConfigured: z.boolean(),
  passwordConfigured: z.boolean(),
  region: z.string().nullable().default(null),
  accessKeyIdConfigured: z.boolean().default(false),
  secretAccessKeyConfigured: z.boolean().default(false),
});

const authEmailSettingsResponseSchema = emailSettingsResponseSchema.extend({
  provider: z.enum(['resend', 'smtp', 'ses']),
});

const newsletterEmailSettingsResponseSchema = emailSettingsResponseSchema.extend({
  blockingCampaignIds: z.array(z.string().min(1)),
});

export type EmailSettings = z.infer<typeof emailSettingsResponseSchema>;
export type NewsletterEmailSettings = z.infer<typeof newsletterEmailSettingsResponseSchema>;

const emailPattern = /^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/;

/** A bare address, or a name and address such as `Oasis of Life <info@example.org>`. */
export function isSenderAddress(value: string) {
  const sender = value.trim();
  if (!sender || sender.length > 254 || /[\r\n]/.test(sender)) return false;
  const named = /^(.+?)\s*<([^<>\s]+)>$/.exec(sender);
  if (!named) return emailPattern.test(sender);
  const name = named[1].trim().replace(/^"(.*)"$/, '$1');
  return (
    name.length > 0 && name.length <= 120 && !/[<>"]/.test(name) && emailPattern.test(named[2])
  );
}

const senderField = z
  .string()
  .refine(
    isSenderAddress,
    'Use an email address, or a name and address like Oasis of Life <info@example.org>.',
  );

export const emailSettingsSchema = z
  .object({
    provider: providerSchema,
    from: senderField,
    apiKey: z.string(),
    host: z.string(),
    port: z
      .number()
      .int('Enter a whole number.')
      .min(1, 'Enter a port between 1 and 65535.')
      .max(65535, 'Enter a port between 1 and 65535.'),
    secure: z.boolean(),
    username: z.string(),
    password: z.string(),
    region: z.string(),
    accessKeyId: z.string(),
    secretAccessKey: z.string(),
  })
  .superRefine((values, context) => {
    if (
      values.provider === 'smtp' &&
      (!values.host.trim() ||
        values.host.trim().length > 253 ||
        !/^[a-z0-9.:-]+$/i.test(values.host.trim()))
    ) {
      context.addIssue({
        code: 'custom',
        path: ['host'],
        message:
          'Enter an SMTP host of up to 253 characters using letters, numbers, dots, hyphens or colons.',
      });
    }
    if (values.provider !== 'ses') return;
    if (!AWS_REGION.test(values.region.trim()))
      context.addIssue({
        code: 'custom',
        path: ['region'],
        message: 'Choose the AWS region your SES account sends from.',
      });
    if (values.accessKeyId.trim() && !AWS_ACCESS_KEY_ID.test(values.accessKeyId.trim()))
      context.addIssue({
        code: 'custom',
        path: ['accessKeyId'],
        message: 'That doesn’t look like an AWS access key ID (it starts with AKIA).',
      });
  });

export type EmailSettingsValues = z.infer<typeof emailSettingsSchema>;

export function emailSettingsPayload(values: EmailSettingsValues) {
  const common = { provider: values.provider, from: values.from.trim() };
  if (values.provider === 'ses') return { ...common, ...sesPayload(values) };
  if (values.provider === 'smtp') {
    return {
      ...common,
      host: values.host.trim(),
      port: values.port,
      secure: values.secure,
      ...(values.username.trim() ? { username: values.username.trim() } : {}),
      ...(values.password ? { password: values.password } : {}),
    };
  }
  return {
    ...common,
    ...(values.apiKey.trim() ? { apiKey: values.apiKey.trim() } : {}),
  };
}

/** Secrets the server never sends back. */
export type Credential = 'apiKey' | 'username' | 'password' | 'accessKeyId' | 'secretAccessKey';

export function canKeepCredential(
  settings: EmailSettings,
  provider: EmailSettingsValues['provider'],
  credential: Credential,
) {
  return (
    settings.source === 'saved' &&
    settings.provider === provider &&
    settings[`${credential}Configured`] === true
  );
}

export function redactCredentialErrors(failure: unknown, values: EmailSettingsValues): unknown {
  const secrets = [
    values.apiKey.trim(),
    values.username.trim(),
    values.password,
    values.accessKeyId.trim(),
    values.secretAccessKey.trim(),
  ].filter(Boolean);
  const redact = (text: string) =>
    secrets.reduce((result, secret) => result.split(secret).join('[redacted]'), text);
  if (failure instanceof ApiError) {
    const errors =
      failure.errors && typeof failure.errors === 'object' && !Array.isArray(failure.errors)
        ? Object.fromEntries(
            Object.entries(failure.errors).map(([field, detail]) => [
              field,
              typeof detail === 'string'
                ? redact(detail)
                : Array.isArray(detail)
                  ? detail.map((item) => (typeof item === 'string' ? redact(item) : item))
                  : detail,
            ]),
          )
        : failure.errors;
    return new ApiError(redact(failure.message), failure.status, errors);
  }
  return failure instanceof Error ? new Error(redact(failure.message)) : failure;
}

async function parseSettings<T>(request: Promise<unknown>, schema: z.ZodType<T>): Promise<T> {
  const parsed = schema.safeParse(await request);
  if (!parsed.success)
    throw new Error('The server returned invalid email settings. Please try again.');
  return parsed.data;
}

export function getEmailSettings() {
  return parseSettings(
    authenticatedRequest('settings/auth-email'),
    authEmailSettingsResponseSchema,
  );
}

export function saveEmailSettings(values: EmailSettingsValues) {
  return parseSettings(
    authenticatedRequest('settings/auth-email', 'PUT', emailSettingsPayload(values)),
    authEmailSettingsResponseSchema,
  );
}

export function getNewsletterEmailSettings() {
  return parseSettings(
    authenticatedRequest('settings/newsletter-email'),
    newsletterEmailSettingsResponseSchema,
  );
}

export function saveNewsletterEmailSettings(values: EmailSettingsValues) {
  return parseSettings(
    authenticatedRequest('settings/newsletter-email', 'PUT', emailSettingsPayload(values)),
    newsletterEmailSettingsResponseSchema,
  );
}
