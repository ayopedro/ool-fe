import { apiRequest, getAccessToken } from '../auth/api'

export function subscribe(email: string) {
  return apiRequest<null>('newsletter/subscribe', { method: 'POST', body: { email } })
}

export function updateSubscription(action: 'confirm' | 'unsubscribe', token: string) {
  return apiRequest<null>(`newsletter/${action}`, { method: 'POST', body: { token } })
}

export function sendNewsletter(subject: string, text: string) {
  const token = getAccessToken()
  if (!token) throw new Error('Your session is unavailable. Please sign in again.')
  return apiRequest<{ sent: number; failed: number }>('newsletter/send', {
    method: 'POST',
    body: { subject, text },
    token,
  })
}
