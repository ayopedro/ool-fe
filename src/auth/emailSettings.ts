import { z } from 'zod'
import { authenticatedRequest } from './session'
import { emailField } from './formSchemas'

export type EmailSettings = {
  source: 'saved' | 'environment' | 'none'
  from: string | null
  host: string | null
  port: number | null
  secure: boolean | null
  username: string | null
  passwordConfigured: boolean
}

export const emailSettingsSchema = z.object({
  from: emailField.max(254, 'Use an email address of at most 254 characters.'),
  host: z.string().trim().min(1, 'Enter the SMTP host.'),
  port: z.string().regex(/^\d+$/, 'Enter a valid port.').refine((value) => Number(value) >= 1 && Number(value) <= 65535, 'Enter a port between 1 and 65535.'),
  secure: z.enum(['true', 'false']),
  username: z.string().trim().min(1, 'Enter the SMTP username.'),
  password: z.string(),
})

export type EmailSettingsValues = z.infer<typeof emailSettingsSchema>

export function emailSettingsPayload(values: EmailSettingsValues) {
  return {
    from: values.from.trim(), host: values.host.trim(), port: Number(values.port),
    secure: values.secure === 'true', username: values.username.trim(),
    ...(values.password ? { password: values.password } : {}),
  }
}

export function hasSavedPassword(settings: EmailSettings) {
  return settings.source === 'saved' && settings.passwordConfigured
}

export function getEmailSettings() {
  return authenticatedRequest<EmailSettings>('settings/auth-email')
}

export function saveEmailSettings(values: EmailSettingsValues) {
  return authenticatedRequest<EmailSettings>('settings/auth-email', 'PUT', emailSettingsPayload(values))
}
