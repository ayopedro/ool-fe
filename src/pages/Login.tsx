import { useLayoutEffect, useRef, useState, type FormEvent } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { gsap } from 'gsap'
import { demoCredentials, useAuth, type Role } from '../auth/AuthContext'

export function Login({ role }: { role: Role }) {
  const { user, login } = useAuth()
  const nav = useNavigate()
  const [error, setError] = useState<string | null>(null)
  const card = useRef<HTMLFormElement>(null)
  const demo = demoCredentials[role]
  const home = role === 'admin' ? '/admin' : '/portal'

  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      gsap.from('.auth-card > *', { y: 24, opacity: 0, duration: 0.7, stagger: 0.07, ease: 'power3.out' })
    }, card)
    return () => ctx.revert()
  }, [])

  if (user?.role === role) return <Navigate to={home} replace />

  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const f = new FormData(e.currentTarget)
    const err = login(String(f.get('email')), String(f.get('password')), role)
    if (err) {
      setError(err)
      gsap.fromTo(card.current, { x: -10 }, { x: 0, duration: 0.5, ease: 'elastic.out(1, 0.3)' })
    } else {
      nav(home)
    }
  }

  return (
    <div className="auth">
      <form className="auth-card" ref={card} onSubmit={submit}>
        <Link to="/" className="link">← Back to site</Link>
        <h1>{role === 'admin' ? 'Admin sign in' : 'Welcome back'}</h1>
        <p className="muted">
          {role === 'admin' ? 'Manage members, groups and events.' : 'Access your groups, events and giving.'}
        </p>
        <label>Email<input name="email" type="email" required autoComplete="email" /></label>
        <label>Password<input name="password" type="password" required autoComplete="current-password" /></label>
        {error && <p className="error" role="alert">{error}</p>}
        <button className="btn" type="submit">Sign in</button>
        <p className="muted small">Demo: {demo.email} / {demo.password}</p>
        <p className="small">
          {role === 'admin' ? <Link to="/login">Member sign in</Link> : <Link to="/admin/login">Church admin sign in</Link>}
        </p>
      </form>
    </div>
  )
}
