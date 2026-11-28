import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Link } from 'react-router-dom'
import { useAuth } from '../auth/useAuth'
import { hasAdminScope } from '../auth/permissions'
import { applyServerErrors, formErrorMessage } from '../auth/formErrors'
import { FormError } from '../components/FormError'
import { useContent } from '../content/ContentContext'
import { createDepartment, departmentSchema, getEligibleLeaders } from '../departments/create'
import type { DepartmentValues } from '../departments/create'
import './AdminContent.css'
import './Newsletter.css'

const empty: DepartmentValues = {
  slug: '', name: '', tagline: '', description: '', leaderUserId: '', activities: '', image: '', hue: '', isPublic: false,
}
const fields = ['slug', 'name', 'tagline', 'description', 'leaderUserId', 'activities', 'image', 'hue', 'isPublic'] as const

export function AdminDepartments() {
  const { user, loading } = useAuth()
  const allowed = hasAdminScope(user, 'departments:create')
  return <div className="newsletter-admin">
    <h1>Departments</h1>
    <p className="newsletter-intro">Create a department for the church community.</p>
    {loading && <p role="status">Checking your access…</p>}
    {!loading && !allowed && <p className="newsletter-feedback">An administrator account with the departments:create permission is required to create departments.</p>}
    {!loading && allowed && user && <DepartmentForm key={user.id} />}
  </div>
}

function DepartmentForm() {
  const { retryDirectory } = useContent()
  const { register, handleSubmit, reset, setError: setFieldError, formState: { errors } } = useForm<DepartmentValues>({
    resolver: zodResolver(departmentSchema), defaultValues: empty,
  })
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)
  const [leaders, setLeaders] = useState<Awaited<ReturnType<typeof getEligibleLeaders>> | null>(null)
  const [leadersError, setLeadersError] = useState<string | null>(null)
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    let active = true
    getEligibleLeaders().then((result) => {
      if (active) setLeaders(result)
    }).catch((failure: unknown) => {
      if (active) setLeadersError(failure instanceof Error ? failure.message : 'Could not load department leaders. Please try again.')
    })
    return () => { active = false }
  }, [attempt])

  async function submit(values: DepartmentValues) {
    if (busy || !leaders?.some((leader) => leader.id === values.leaderUserId)) return
    setBusy(true)
    setError(null)
    setSuccess(null)
    try {
      await createDepartment(values)
      setSuccess(values.isPublic ? 'Department created and visible in the public directory.' : 'Department created. It is not visible in the public directory.')
      reset(empty)
      if (values.isPublic) retryDirectory('departments')
    } catch (failure) {
      applyServerErrors(failure, fields, setFieldError)
      setError(formErrorMessage(failure, 'Could not create the department.', fields))
    } finally {
      setBusy(false)
    }
  }

  return <>
      {success && <p className="newsletter-feedback" role="status">{success} <Link className="link" to="/departments">View public directory</Link></p>}
      <form className="cms-editor newsletter-form" onSubmit={handleSubmit(submit)} noValidate>
        <label>Name<input {...register('name')} required maxLength={200} aria-invalid={Boolean(errors.name)} aria-describedby={errors.name ? 'department-name-error' : undefined} /><FormError id="department-name-error" message={errors.name?.message} /></label>
        <label>Slug<input {...register('slug')} required maxLength={100} aria-invalid={Boolean(errors.slug)} aria-describedby={errors.slug ? 'department-slug-hint department-slug-error' : 'department-slug-hint'} /><span className="small" id="department-slug-hint">Used in the public URL; lowercase letters, numbers and hyphens only.</span><FormError id="department-slug-error" message={errors.slug?.message} /></label>
        <label>Tagline<input {...register('tagline')} required maxLength={500} aria-invalid={Boolean(errors.tagline)} aria-describedby={errors.tagline ? 'department-tagline-error' : undefined} /><FormError id="department-tagline-error" message={errors.tagline?.message} /></label>
        <label>Description<textarea {...register('description')} required maxLength={5000} rows={4} aria-invalid={Boolean(errors.description)} aria-describedby={errors.description ? 'department-description-error' : undefined} /><FormError id="department-description-error" message={errors.description?.message} /></label>
        <label>Department leader<select {...register('leaderUserId')} required disabled={!leaders?.length || busy} aria-invalid={Boolean(errors.leaderUserId)} aria-describedby={errors.leaderUserId ? 'department-leader-error' : undefined}>
          <option value="">Select an administrator</option>
          {leaders?.map((leader) => <option key={leader.id} value={leader.id}>{leader.name}</option>)}
        </select><FormError id="department-leader-error" message={errors.leaderUserId?.message} /></label>
        {!leaders && !leadersError && <p role="status">Loading administrators…</p>}
        {leadersError && <div><p className="error" role="alert">{leadersError}</p><button className="newsletter-text-button" type="button" onClick={() => { setLeadersError(null); setAttempt((value) => value + 1) }}>Try again</button></div>}
        {leaders?.length === 0 && <p role="status">No eligible administrators are available. An active administrator is needed to lead a department.</p>}
        <label>Activities (optional)<textarea {...register('activities')} rows={4} aria-invalid={Boolean(errors.activities)} aria-describedby={errors.activities ? 'department-activities-hint department-activities-error' : 'department-activities-hint'} /><span className="small" id="department-activities-hint">Enter one activity per line.</span><FormError id="department-activities-error" message={errors.activities?.message} /></label>
        <label>Image URL (optional)<input {...register('image')} type="url" maxLength={2048} aria-invalid={Boolean(errors.image)} aria-describedby={errors.image ? 'department-image-error' : undefined} /><FormError id="department-image-error" message={errors.image?.message} /></label>
        <label>Hue (optional)<input {...register('hue')} maxLength={20} aria-invalid={Boolean(errors.hue)} aria-describedby={errors.hue ? 'department-hue-error' : undefined} /><FormError id="department-hue-error" message={errors.hue?.message} /></label>
        <label className="cms-checkbox"><input type="checkbox" {...register('isPublic')} aria-invalid={Boolean(errors.isPublic)} aria-describedby={errors.isPublic ? 'department-public-error' : undefined} /> Show in the public directory</label>
        <FormError id="department-public-error" message={errors.isPublic?.message} />
        {error && <p className="error" role="alert">{error}</p>}
        <button className="btn btn-small" type="submit" disabled={busy || !leaders?.length}>{busy ? 'Creating…' : 'Create department'}</button>
      </form>
  </>
}
