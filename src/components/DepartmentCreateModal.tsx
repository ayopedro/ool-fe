import { useEffect, useState } from 'react'
import { useForm, useWatch } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { toast } from 'sonner'
import { Eye, EyeOff, Globe, ImageOff, Lock } from 'lucide-react'
import { applyServerErrors, formErrorMessage } from '../auth/formErrors'
import { useContent } from '../content/ContentContext'
import { createDepartment, departmentSchema, getEligibleLeaders, slugify } from '../departments/create'
import type { DepartmentValues } from '../departments/create'
import { FormError } from './FormError'
import { GroupCover } from './GroupCard'
import { Modal } from './Modal'
import './DepartmentCreateModal.css'

const empty: DepartmentValues = { slug: '', name: '', tagline: '', description: '', leaderUserId: '', activities: '', image: '', hue: '', isPublic: false }
const fields = ['slug', 'name', 'tagline', 'description', 'leaderUserId', 'activities', 'image', 'hue', 'isPublic'] as const
const hues = [
  { value: '', label: 'Automatic' },
  { value: '160', label: 'Green' },
  { value: '205', label: 'Blue' },
  { value: '260', label: 'Violet' },
  { value: '335', label: 'Rose' },
  { value: '30', label: 'Amber' },
  { value: '95', label: 'Olive' },
]

export function DepartmentCreateModal({ onClose, onCreated }: { onClose: () => void; onCreated: () => void }) {
  const { retryDirectory } = useContent()
  const { register, handleSubmit, setValue, control, setError: setFieldError, formState: { errors, dirtyFields } } = useForm<DepartmentValues>({
    resolver: zodResolver(departmentSchema), defaultValues: empty,
  })
  const values = useWatch({ control })
  const [busy, setBusy] = useState(false)
  const [slugEdited, setSlugEdited] = useState(false)
  const [imageFailed, setImageFailed] = useState(false)
  const [leaders, setLeaders] = useState<Awaited<ReturnType<typeof getEligibleLeaders>> | null>(null)
  const [leadersError, setLeadersError] = useState<string | null>(null)
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    let active = true
    getEligibleLeaders().then((result) => { if (active) { setLeaders(result); setLeadersError(null) } })
      .catch((failure: unknown) => { if (active) setLeadersError(failure instanceof Error ? failure.message : 'Could not load department leaders.') })
    return () => { active = false }
  }, [attempt])

  const nameField = register('name')
  const slugField = register('slug')

  async function submit(form: DepartmentValues) {
    if (busy || !leaders?.some((leader) => leader.id === form.leaderUserId)) return
    setBusy(true)
    try {
      await createDepartment(form)
      toast.success(form.isPublic ? 'Department created and shown in the public directory.' : 'Department created. It is internal for now.')
      if (form.isPublic) retryDirectory('departments')
      onCreated()
    } catch (failure) {
      applyServerErrors(failure, fields, setFieldError)
      toast.error(formErrorMessage(failure, 'Could not create the department.', fields))
    } finally { setBusy(false) }
  }

  const preview = { id: 'preview', name: values.name?.trim() || 'Department name', tagline: values.tagline?.trim() || 'A short line about what you do', image: !imageFailed ? values.image?.trim() ?? '' : '', hue: values.hue ?? '', access: '' }
  const leaderName = leaders?.find((leader) => leader.id === values.leaderUserId)?.name

  return <Modal open size="large" title="Create a department" description="Set up a team people can serve in. You can change everything later." onClose={() => { if (!busy) onClose() }}
    footer={<>
      <button className="btn btn-ghost btn-small" type="button" disabled={busy} onClick={onClose}>Cancel</button>
      <button className="btn btn-small" type="submit" form="department-create-form" disabled={busy || !leaders?.length}>{busy ? 'Creating…' : 'Create department'}</button>
    </>}>
    <form id="department-create-form" className="dept-form" onSubmit={handleSubmit(submit)} noValidate>
      <div className="dept-preview" aria-hidden="true">
        <GroupCover group={preview} className="dept-preview-cover" />
        <div>
          <span className="dept-preview-label">Preview</span>
          <strong>{preview.name}</strong>
          <span>{preview.tagline}</span>
          <span className="dept-preview-meta">{values.isPublic ? <><Globe size={13} /> Public</> : <><Lock size={13} /> Internal</>}{leaderName ? ` · Led by ${leaderName}` : ''}</span>
        </div>
      </div>

      <fieldset className="dept-section">
        <legend>About the department</legend>
        <div className="dept-grid">
          <label>Name
            <input {...nameField} onChange={(event) => {
              void nameField.onChange(event)
              if (!slugEdited) setValue('slug', slugify(event.target.value), { shouldValidate: Boolean(dirtyFields.slug || errors.slug) })
            }} maxLength={200} required placeholder="e.g. Media" aria-invalid={Boolean(errors.name)} aria-describedby={errors.name ? 'dept-name-error' : undefined} autoFocus />
            <FormError id="dept-name-error" message={errors.name?.message} />
          </label>
          <label>Web address
            <span className="dept-slug"><span aria-hidden="true">/departments/</span>
              <input {...slugField} onChange={(event) => { setSlugEdited(true); void slugField.onChange(event) }} maxLength={100} required placeholder="media" aria-invalid={Boolean(errors.slug)} aria-describedby={errors.slug ? 'dept-slug-hint dept-slug-error' : 'dept-slug-hint'} />
            </span>
            <span className="dept-hint" id="dept-slug-hint">Filled in from the name. Lowercase letters, numbers and hyphens.</span>
            <FormError id="dept-slug-error" message={errors.slug?.message} />
          </label>
        </div>
        <label>Tagline<input {...register('tagline')} maxLength={500} required placeholder="e.g. Sound, streaming and visuals for every service" aria-invalid={Boolean(errors.tagline)} aria-describedby={errors.tagline ? 'dept-tagline-error' : undefined} /><FormError id="dept-tagline-error" message={errors.tagline?.message} /></label>
        <label>Description<textarea {...register('description')} rows={4} maxLength={5000} required placeholder="What does this team do, and who is it for?" aria-invalid={Boolean(errors.description)} aria-describedby={errors.description ? 'dept-description-error' : undefined} /><FormError id="dept-description-error" message={errors.description?.message} /></label>
        <label><span>What we do <span className="dept-optional">Optional</span></span><textarea {...register('activities')} rows={3} placeholder={'Sunday sound desk\nLivestream production\nMonthly training'} aria-invalid={Boolean(errors.activities)} aria-describedby={errors.activities ? 'dept-activities-hint dept-activities-error' : 'dept-activities-hint'} /><span className="dept-hint" id="dept-activities-hint">One activity per line.</span><FormError id="dept-activities-error" message={errors.activities?.message} /></label>
      </fieldset>

      <fieldset className="dept-section">
        <legend>Leadership</legend>
        <label>Department leader
          <select {...register('leaderUserId')} required disabled={!leaders?.length || busy} aria-invalid={Boolean(errors.leaderUserId)} aria-describedby={errors.leaderUserId ? 'dept-leader-hint dept-leader-error' : 'dept-leader-hint'}>
            <option value="">{leaders ? 'Choose a leader' : 'Loading leaders…'}</option>
            {leaders?.map((leader) => <option key={leader.id} value={leader.id}>{leader.name}</option>)}
          </select>
          <span className="dept-hint" id="dept-leader-hint">Leaders must be active administrators.</span>
          <FormError id="dept-leader-error" message={errors.leaderUserId?.message} />
        </label>
        {leadersError && <p className="dept-alert" role="alert">{leadersError} <button className="dept-link" type="button" onClick={() => { setLeadersError(null); setAttempt((n) => n + 1) }}>Try again</button></p>}
        {leaders?.length === 0 && <p className="dept-alert" role="status">No active administrators are available to lead a department yet.</p>}
      </fieldset>

      <fieldset className="dept-section">
        <legend>How it looks</legend>
        <div className="dept-colour">
          <span className="dept-colour-label" id="dept-colour-label">Colour</span>
          <div className="dept-swatches" role="radiogroup" aria-labelledby="dept-colour-label">
            {hues.map((hue) => <label key={hue.label} className="dept-swatch" title={hue.label}>
              <input type="radio" name="dept-hue" value={hue.value} checked={(values.hue ?? '') === hue.value} onChange={() => setValue('hue', hue.value, { shouldDirty: true })} />
              <span style={hue.value ? { background: `linear-gradient(135deg, hsl(${hue.value} 55% 18%), hsl(${hue.value} 50% 38%))` } : undefined} aria-hidden="true" />
              <span className="sr-only">{hue.label}</span>
            </label>)}
          </div>
        </div>
        <label><span>Image link <span className="dept-optional">Optional</span></span>
          <span className="dept-image">
            <input {...register('image')} type="url" maxLength={2048} placeholder="https://…" onBlur={() => setImageFailed(false)} aria-invalid={Boolean(errors.image)} aria-describedby={errors.image ? 'dept-image-error' : 'dept-image-hint'} />
            {values.image?.trim() && (imageFailed ? <span className="dept-image-thumb is-broken" title="This image could not be loaded"><ImageOff size={16} /></span> : <img className="dept-image-thumb" src={values.image.trim()} alt="" onError={() => setImageFailed(true)} />)}
          </span>
          <span className="dept-hint" id="dept-image-hint">Leave empty to use the colour above.</span>
          <FormError id="dept-image-error" message={errors.image?.message} />
        </label>
        <label className="dept-visibility">
          <input type="checkbox" {...register('isPublic')} />
          <span className="dept-visibility-icon" aria-hidden="true">{values.isPublic ? <Eye size={18} /> : <EyeOff size={18} />}</span>
          <span><strong>Show in the public directory</strong><small>{values.isPublic ? 'Visitors to the website will see this department.' : 'Only admins will see it until you switch this on.'}</small></span>
          <span className="dept-switch" aria-hidden="true" />
        </label>
      </fieldset>
    </form>
  </Modal>
}
