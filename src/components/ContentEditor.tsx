import { useState } from 'react';
import { isStreamUrl } from '../content/livestream';
import { sections, type Entry, type Section } from '../content/schema';

export function ContentEditor({
  section,
  entry,
  onCancel,
  onPreview,
}: {
  section: Section;
  entry: Entry | null;
  onCancel: () => void;
  onPreview?: (entry: Entry) => void;
}) {
  const definition = sections[section];
  const [values, setValues] = useState<Entry>(() => ({
    id: entry?.id ?? '',
    ...Object.fromEntries(
      definition.fields.map((field) => [
        field.key,
        entry?.[field.key] ?? field.options?.[0]?.value ?? '',
      ]),
    ),
    ...(entry?.hue ? { hue: entry.hue } : {}),
  }));
  return (
    <form
      className="cms-editor"
      onSubmit={(event) => {
        event.preventDefault();
        onPreview?.(values);
      }}
    >
      <h2>
        {entry ? 'Edit' : 'New'} {definition.singular}
      </h2>
      {definition.fields.map((field) => (
        <label key={field.key}>
          {field.label}
          {field.optional && ' (optional)'}
          {field.type === 'select' ? (
            <select
              value={values[field.key]}
              onChange={(e) => setValues({ ...values, [field.key]: e.target.value })}
            >
              {field.options?.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          ) : field.type === 'textarea' ? (
            <textarea
              required={!field.optional}
              value={values[field.key]}
              onChange={(e) => setValues({ ...values, [field.key]: e.target.value })}
              rows={field.key === 'body' ? 8 : 3}
            />
          ) : (
            <input
              required={!field.optional}
              type={field.type ?? 'text'}
              pattern={section === 'events' && field.key === 'image' ? 'https?://.+' : undefined}
              value={values[field.key]}
              onChange={(e) => setValues({ ...values, [field.key]: e.target.value })}
            />
          )}
          {field.hint && <span className="small">{field.hint}</span>}
          {section === 'events' && field.key === 'image' && isStreamUrl(values.image) && (
            <img className="cms-event-image" src={values.image} alt={values.imageAlt || ''} />
          )}
        </label>
      ))}
      <div className="cms-actions">
        <button className="btn btn-small" type="submit" disabled={!onPreview}>
          {onPreview ? 'Add temporary preview' : 'Save changes'}
        </button>
        <button className="btn btn-ghost btn-small" type="button" onClick={onCancel}>
          Cancel
        </button>
      </div>
    </form>
  );
}
