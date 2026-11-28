import { z } from 'zod'
import { authenticatedRequest } from './session'
import { emailField } from './formSchemas'

export type EmailSettings = {
  source: 'saved' | 'environment' | 'none' | 'reconfiguration_required'
  from: string | null
  apiKeyConfigured: boolean
}

export const emailSettingsSchema = z.object({
  from: emailField.max(254, 'Use an email address of at most 254 characters.'),
  apiKey: z.string(),
})

export type EmailSettingsValues = z.infer<typeof emailSettingsSchema>

export function emailSettingsPayload(values: EmailSettingsValues) {
  return {
    from: values.from.trim(),
    ...(values.apiKey.trim() ? { apiKey: values.apiKey.trim() } : {}),
  }
}

export function hasSavedApiKey(settings: EmailSettings) {
  return settings.source === 'saved' && settings.apiKeyConfigured
}

export function getEmailSettings() {
  return authenticatedRequest<EmailSettings>('settings/auth-email')
}

export function saveEmailSettings(values: EmailSettingsValues) {
  return authenticatedRequest<EmailSettings>('settings/auth-email', 'PUT', emailSettingsPayload(values))
}
