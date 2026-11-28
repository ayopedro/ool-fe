import { z } from 'zod'
import { apiRequest } from '../auth/api'
import { emailField } from '../auth/formSchemas'

export const counsellingEnabled = import.meta.env.VITE_COUNSELLING_API_ENABLED === 'true'

export const counsellingSchema = z.object({
  email: emailField,
  name: z.string().trim().max(120, 'Use no more than 120 characters.'),
  message: z.string().trim().max(2000, 'Use no more than 2000 characters.'),
})

export type CounsellingForm = z.infer<typeof counsellingSchema>
export type CounsellingRequest = {
  id: string
  email: string
  name: string | null
  message: string | null
  createdAt: string
}
export type CounsellingPage = { items: CounsellingRequest[]; nextOffset: number | null }

export function submitCounsellingRequest(values: CounsellingForm) {
  const { email, name, message } = counsellingSchema.parse(values)
  return apiRequest<null>('counselling/requests', {
    method: 'POST',
    body: { email, ...(name ? { name } : {}), ...(message ? { message } : {}) },
  })
}
