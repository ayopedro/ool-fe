import { useState } from 'react'

export type AnnouncementEdit = {
  title: string
  body: string
  date: string
  location: string
  imageAlt: string
  image: File | null
  removeImage: boolean
}

export function AnnouncementEditor({ initial, saving, error, onSave, onCancel }: {
  initial: { title: string; body: string; date: string | null; location: string | null; imageUrl: string | null; imageAlt: string | null }
  saving: boolean
  error: string | null
  onSave: (values: AnnouncementEdit) => void
  onCancel: () => void
}) {
  const [title, setTitle] = useState(initial.title)
  const [body, setBody] = useState(initial.body)
  const [date, setDate] = useState(initial.date ?? '')
  const [location, setLocation] = useState(initial.location ?? '')
  const [imageAlt, setImageAlt] = useState(initial.imageAlt ?? '')
  const [image, setImage] = useState<File | null>(null)
  const [removeImage, setRemoveImage] = useState(false)
  const [fileError, setFileError] = useState<string | null>(null)

  return (
    <form className="cms-editor" onSubmit={(event) => {
      event.preventDefault()
      if (!title.trim() || fileError) return
      onSave({ title: title.trim(), body: body.trim(), date, location: location.trim(), imageAlt: imageAlt.trim(), image, removeImage })
    }}>
      <h2>Announcement draft</h2>
      <label>Title
        <input required maxLength={200} value={title} onChange={(event) => setTitle(event.target.value)} />
      </label>
      <label>Message
        <textarea maxLength={5000} rows={6} value={body} onChange={(event) => setBody(event.target.value)} />
      </label>
      <label>Date (optional)<input type="date" value={date} onChange={(event) => setDate(event.target.value)} /></label>
      <label>Location (optional)<input maxLength={500} value={location} onChange={(event) => setLocation(event.target.value)} /></label>
      {initial.imageUrl && !removeImage && <img className="cms-event-image" src={initial.imageUrl} alt={initial.imageAlt ?? ''} />}
      <label>Image (optional)
        <input type="file" accept="image/jpeg,image/png,image/webp" onChange={(event) => {
          const file = event.target.files?.[0] ?? null
          setFileError(file && (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type) || file.size > 5 * 1024 * 1024) ? 'Choose a JPEG, PNG or WebP image up to 5 MiB.' : null)
          setImage(file)
          setRemoveImage(false)
        }} />
        <span className="small">JPEG, PNG or WebP, up to 5 MiB. Uploaded images are publicly accessible before publication.</span>
      </label>
      {(image || (initial.imageUrl && !removeImage)) && <label>Image description (optional)<input maxLength={500} value={imageAlt} onChange={(event) => setImageAlt(event.target.value)} /></label>}
      {initial.imageUrl && !image && <label className="cms-checkbox">
        <input type="checkbox" checked={removeImage} onChange={(event) => setRemoveImage(event.target.checked)} /> Remove current image
      </label>}
      {error && <p className="error" role="alert">{error}</p>}
      {fileError && <p className="error" role="alert">{fileError}</p>}
      <div className="cms-actions">
        <button className="btn btn-small" type="submit" disabled={saving}>{saving ? 'Saving…' : 'Save draft'}</button>
        <button className="btn btn-ghost btn-small" type="button" disabled={saving} onClick={onCancel}>Cancel</button>
      </div>
    </form>
  )
}
