import { z } from 'zod'
import { authenticatedRequest } from '../auth/session'

export const departmentSchema = z.object({
  slug: z.string().trim().min(1, 'Enter a slug.').max(100).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'Use lowercase letters, numbers and single hyphens.'),
  name: z.string().trim().min(1, 'Enter a name.').max(200),
  tagline: z.string().trim().min(1, 'Enter a tagline.').max(500),
  description: z.string().trim().min(1, 'Enter a description.').max(5000),
  leaderName: z.string().trim().min(1, 'Enter the leader’s name.').max(200),
  activities: z.string().refine((value) => {
    const lines = value.split('\n').map((line) => line.trim()).filter(Boolean)
    return lines.length <= 100 && lines.every((line) => line.length <= 500)
  }, 'Enter at most 100 activities, each no longer than 500 characters.'),
  image: z.string().trim().max(2048).refine((value) => {
    if (!value) return true
    try { return ['http:', 'https:'].includes(new URL(value).protocol) } catch { return false }
  }, 'Enter a link beginning with http:// or https://.'),
  hue: z.string().trim().max(20),
  isPublic: z.boolean(),
})

export type DepartmentValues = z.infer<typeof departmentSchema>

export function departmentPayload(values: DepartmentValues) {
  return {
    ...values,
    activities: values.activities.split('\n').map((line) => line.trim()).filter(Boolean),
    ...(values.image ? { image: values.image } : { image: undefined }),
    ...(values.hue ? { hue: values.hue } : { hue: undefined }),
  }
}

export function createDepartment(values: DepartmentValues) {
  return authenticatedRequest('departments', 'POST', departmentPayload(values))
}
