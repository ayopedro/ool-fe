import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from './useAuth'

declare global {
  interface Window {
    google?: {
      accounts: {
        id: {
          initialize: (options: { client_id: string; callback: (response: { credential: string }) => void }) => void
          renderButton: (element: HTMLElement, options: { theme: string; size: string; text: string }) => void
        }
      }
    }
  }
}

let scriptPromise: Promise<void> | null = null
function loadGoogle(): Promise<void> {
  if (window.google?.accounts.id) return Promise.resolve()
  if (scriptPromise) return scriptPromise
  scriptPromise = new Promise<void>((resolve, reject) => {
    const script = document.createElement('script')
    script.src = 'https://accounts.google.com/gsi/client'
    script.async = true
    script.onload = () => resolve()
    script.onerror = () => { script.remove(); reject(new Error('Google sign-in could not load. Please try again later.')) }
    document.head.appendChild(script)
  }).catch((error: unknown) => { scriptPromise = null; throw error })
  return scriptPromise
}

export function GoogleSignIn({ returnTo }: { returnTo?: string }) {
  const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID?.trim()
  const element = useRef<HTMLDivElement>(null)
  const { googleLogin } = useAuth()
  const navigate = useNavigate()
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const loginRef = useRef(googleLogin)

  useEffect(() => { loginRef.current = googleLogin }, [googleLogin])

  useEffect(() => {
    if (!clientId) return
    let active = true
    loadGoogle().then(() => {
      if (!active || !element.current) return
      if (!window.google?.accounts.id) throw new Error('Google sign-in could not load. Please try again later.')
      window.google.accounts.id.initialize({
        client_id: clientId,
        callback: (response) => {
          setBusy(true)
          setError(null)
          loginRef.current(response.credential).then((user) => {
            if (active) navigate(returnTo ?? (user.role === 'admin' ? '/admin' : '/portal'))
          }).catch((failure: unknown) => {
            if (active) setError(failure instanceof Error ? failure.message : 'Google sign-in failed. Please try again.')
          }).finally(() => { if (active) setBusy(false) })
        },
      })
      element.current.replaceChildren()
      window.google.accounts.id.renderButton(element.current, { theme: 'outline', size: 'large', text: 'continue_with' })
    }).catch((failure: unknown) => {
      if (active) setError(failure instanceof Error ? failure.message : 'Google sign-in could not load.')
    })
    return () => { active = false }
  }, [clientId, navigate, returnTo])

  if (!clientId) return <p className="auth-method-notice">Google sign-in is not configured.</p>
  return <div>
    <div ref={element} aria-busy={busy} />
    {busy && <p role="status">Signing in with Google…</p>}
    {error && <p className="auth-notice" role="alert">{error}</p>}
  </div>
}
