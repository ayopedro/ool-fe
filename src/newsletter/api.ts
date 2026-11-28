import { apiRequest, getAccessToken } from '../auth/api'
import { createClient } from '@sanity/client'
import type { PortableTextProps } from '@portabletext/react'
import { dataset, projectId, sanityConfigured } from '../content/sanity'

export type PublishedNewsletter = {
  id: string
  revision: string
  subject: string
  body: PortableTextProps['value']
}

export function getPublishedNewsletters(signal: AbortSignal) {
  if (!sanityConfigured) throw new Error('The content editor is not configured. Ask your site administrator to set it up.')
  const client = createClient({ projectId, dataset, apiVersion: '2025-02-19', useCdn: false, perspective: 'published' })
  return client.fetch<PublishedNewsletter[]>(
    '*[_type == "newsletter"] | order(_updatedAt desc) { "id": _id, "revision": _rev, subject, body }',
    {},
    { signal },
  )
}

export function subscribe(email: string) {
  return apiRequest<null>('newsletter/subscribe', { method: 'POST', body: { email } })
}

export function updateSubscription(action: 'confirm' | 'unsubscribe', token: string) {
  return apiRequest<null>(`newsletter/${action}`, { method: 'POST', body: { token } })
}

export type Campaign = {
  id: string
  documentId: string
  revision: string
  status: 'processing' | 'completed' | 'completed_with_unknown'
  counts: { pending: number; sending: number; accepted: number; unknown: number; skipped: number }
}

function adminToken() {
  const token = getAccessToken()
  if (!token) throw new Error('Your session is unavailable. Please sign in again.')
  return token
}

export function sendNewsletter(documentId: string, revision: string, requestId: string) {
  return apiRequest<{ campaignId: string }>('newsletter/send', {
    method: 'POST',
    body: { documentId, revision, requestId },
    token: adminToken(),
  })
}

export function getCampaign(id: string) {
  return apiRequest<Campaign>(`newsletter/campaigns/${encodeURIComponent(id)}`, { token: adminToken() })
}

export function retryCampaign(id: string, requestId: string) {
  return apiRequest<{ retried: number }>(`newsletter/campaigns/${encodeURIComponent(id)}/retry`, {
    method: 'POST',
    body: { requestId, acknowledgePossibleDuplicates: true },
    token: adminToken(),
  })
}
