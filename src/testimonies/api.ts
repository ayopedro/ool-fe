import { z } from 'zod'
import { apiRequest } from '../auth/api'

export const testimoniesEnabled = import.meta.env.VITE_TESTIMONIES_API_ENABLED === 'true'

export const testimonySchema = z.object({
  content: z.string().trim().min(1, 'Enter your testimony.').max(5000, 'Use 5,000 characters or fewer.'),
  anonymous: z.boolean(),
})
export type TestimonySubmission = z.infer<typeof testimonySchema>

const publicTestimonySchema = z.object({
  id: z.string(),
  content: z.string(),
  authorName: z.string().nullable(),
  createdAt: z.string(),
})
export type PublicTestimony = z.infer<typeof publicTestimonySchema>

export type PendingTestimony = {
  id: string
  content: string
  anonymous: boolean
  status: 'PENDING'
  createdAt: string
  author: { id: string; firstName: string; lastName: string }
}

export async function getPublicTestimonies(signal?: AbortSignal): Promise<PublicTestimony[]> {
  const data = await apiRequest<unknown>('testimonies', { signal })
  return z.array(publicTestimonySchema).parse(data)
}
