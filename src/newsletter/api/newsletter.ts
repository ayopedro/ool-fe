import { apiRequest } from '../../auth/api/auth';
import { authenticatedRequest } from '../../auth/session';
import { createClient } from '@sanity/client';
import type { PortableTextProps } from '@portabletext/react';
import { dataset, projectId, sanityConfigured } from '../../content/sanity';

export type PublishedNewsletter = {
  id: string;
  revision: string;
  subject: string;
  body: PortableTextProps['value'];
};

export function getPublishedNewsletters(signal: AbortSignal) {
  if (!sanityConfigured)
    throw new Error(
      'The content editor is not configured. Ask your site administrator to set it up.',
    );
  const client = createClient({
    projectId,
    dataset,
    apiVersion: '2025-02-19',
    useCdn: false,
    perspective: 'published',
  });
  return client.fetch<PublishedNewsletter[]>(
    '*[_type == "newsletter"] | order(_updatedAt desc) { "id": _id, "revision": _rev, subject, body }',
    {},
    { signal },
  );
}

export function subscribe(email: string) {
  return apiRequest<null>('newsletter/subscribe', {
    method: 'POST',
    body: { email },
  });
}

export function updateSubscription(action: 'confirm' | 'unsubscribe', token: string) {
  return apiRequest<null>(`newsletter/${action}`, {
    method: 'POST',
    body: { token },
  });
}

export type Campaign = {
  id: string;
  documentId: string;
  revision: string;
  status: 'processing' | 'completed' | 'completed_with_unknown' | 'cancelled';
  counts: {
    pending: number;
    sending: number;
    accepted: number;
    unknown: number;
    skipped: number;
  };
};

export function sendNewsletter(documentId: string, revision: string, requestId: string) {
  return authenticatedRequest<{ campaignId: string }>('newsletter/send', 'POST', {
    documentId,
    revision,
    requestId,
  });
}

export function getCampaign(id: string) {
  return authenticatedRequest<Campaign>(`newsletter/campaigns/${encodeURIComponent(id)}`);
}

export function retryCampaign(id: string, requestId: string) {
  return authenticatedRequest<{ retried: number }>(
    `newsletter/campaigns/${encodeURIComponent(id)}/retry`,
    'POST',
    { requestId, acknowledgePossibleDuplicates: true },
  );
}

export function cancelCampaign(id: string) {
  return authenticatedRequest<{ cancelled: true }>(
    `newsletter/campaigns/${encodeURIComponent(id)}/cancel`,
    'POST',
  );
}
