import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ContentEditor } from '../components/ContentEditor'
import { useContent } from '../content/ContentContext'
import { sections, sectionKeys, type Entry, type Section } from '../content/schema'
import './AdminContent.css'

export function AdminContent({ initialSection = 'posts' }: { initialSection?: Section }) {
  const { content } = useContent()
  const [section, setSection] = useState<Section>(initialSection)
  const [editing, setEditing] = useState<Entry | 'new' | null>(null)
  const definition = sections[section]
  const sanityEditorial = section === 'posts' || section === 'pastorDesk' || section === 'devotionals' || section === 'messages'

  function selectSection(next: Section) {
    if (editing && !window.confirm('Discard unsaved changes?')) return
    setSection(next)
    setEditing(null)
  }

  return (
    <div className="cms">
      <h1>{initialSection === 'recordings' ? 'Media' : 'Content'}</h1>
      <p className="cms-notice">Articles, devotionals, monthly messages and pastor’s messages are managed in the editor. Other sections remain previews and cannot be saved here.</p>
      <nav className="cms-sections" aria-label="Content categories">
        {sectionKeys.map((key) => (
          <button key={key} type="button" aria-current={section === key ? 'page' : undefined} onClick={() => selectSection(key)}>
            {sections[key].label}
          </button>
        ))}
      </nav>
      {sanityEditorial ? (
        <section>
          <div className="cms-header"><h2>{definition.label}</h2><Link className="btn btn-small" to="/studio">Open editor</Link></div>
          <p>Use the editor to format, review and publish content. Editor sign-in is separate from the church account.</p>
        </section>
      ) : editing ? (
        <ContentEditor
          key={`${section}-${editing === 'new' ? 'new' : editing.id}`}
          section={section}
          entry={editing === 'new' ? null : editing}
          onCancel={() => setEditing(null)}
        />
      ) : (
        <>
          <div className="cms-header">
            <h2>{definition.label}</h2>
            <button type="button" className="btn btn-small" onClick={() => setEditing('new')}>Add {definition.singular}</button>
          </div>
          {content[section].length === 0 ? (
            <p className="muted">No sample {definition.label.toLowerCase()} available.</p>
          ) : (
            <div className="cms-list">
              {content[section].map((entry) => (
                <article className="cms-row" key={entry.id}>
                  <div><strong>{entry.title || entry.name}</strong>{entry.date && <p className="muted small">{entry.date}</p>}</div>
                  <div className="cms-actions">
                    <button className="btn btn-ghost btn-small" type="button" onClick={() => setEditing(entry)}>Edit</button>
                    <button className="cms-delete" type="button" disabled>Delete</button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  )
}
