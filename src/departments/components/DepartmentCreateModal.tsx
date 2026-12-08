import { useState } from 'react';
import { ImageUpload } from '../../components/ImageUpload';
import { useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from 'sonner';
import { Globe } from 'lucide-react';
import { applyServerErrors, formErrorMessage } from '../../auth/formErrors';
import { useContent } from '../../content/ContentContext';
import { createDepartment, departmentSchema, slugify } from '../create';
import type { DepartmentValues } from '../create';
import { FormError } from '../../components/FormError';
import { GroupCover } from '../../groups/components/GroupCard';
import { Modal } from '../../components/Modal';
import './DepartmentCreateModal.css';

const empty: DepartmentValues = {
  slug: '',
  name: '',
  tagline: '',
  description: '',
  activities: '',
  image: '',
  hue: '',
  isPublic: true,
};
const fields = [
  'slug',
  'name',
  'tagline',
  'description',
  'activities',
  'image',
  'hue',
  'isPublic',
] as const;
const hues = [
  { value: '', label: 'Automatic' },
  { value: '160', label: 'Green' },
  { value: '205', label: 'Blue' },
  { value: '260', label: 'Violet' },
  { value: '335', label: 'Rose' },
  { value: '30', label: 'Amber' },
  { value: '95', label: 'Olive' },
];

export function DepartmentCreateModal({
  onClose,
  onCreated,
}: {
  onClose: () => void;
  onCreated: () => void;
}) {
  const { retryDirectory } = useContent();
  const {
    register,
    handleSubmit,
    setValue,
    control,
    setError: setFieldError,
    formState: { errors, dirtyFields },
  } = useForm<DepartmentValues>({
    resolver: zodResolver(departmentSchema),
    defaultValues: empty,
  });
  const values = useWatch({ control });
  const [busy, setBusy] = useState(false);
  const [slugEdited, setSlugEdited] = useState(false);
  const [imageFailed, setImageFailed] = useState(false);

  const nameField = register('name');
  const slugField = register('slug');

  async function submit(form: DepartmentValues) {
    if (busy) return;
    setBusy(true);
    try {
      await createDepartment(form);
      toast.success('Department created and shown in the public directory.');
      retryDirectory('departments');
      onCreated();
    } catch (failure) {
      applyServerErrors(failure, fields, setFieldError);
      toast.error(formErrorMessage(failure, 'Could not create the department.', fields));
    } finally {
      setBusy(false);
    }
  }

  const preview = {
    id: 'preview',
    name: values.name?.trim() || 'Department name',
    tagline: values.tagline?.trim() || 'A short line about what you do',
    image: !imageFailed ? (values.image?.trim() ?? '') : '',
    hue: values.hue ?? '',
    access: '',
  };

  return (
    <Modal
      open
      size="large"
      title="Create a department"
      description="Set up a team people can serve in. You can change everything later."
      onClose={() => {
        if (!busy) onClose();
      }}
      footer={
        <>
          <button
            className="btn btn-ghost btn-small"
            type="button"
            disabled={busy}
            onClick={onClose}
          >
            Cancel
          </button>
          <button
            className="btn btn-small"
            type="submit"
            form="department-create-form"
            disabled={busy}
          >
            {busy ? 'Creating…' : 'Create department'}
          </button>
        </>
      }
    >
      <form
        id="department-create-form"
        className="dept-form"
        onSubmit={handleSubmit(submit)}
        noValidate
      >
        <div className="dept-preview" aria-hidden="true">
          <GroupCover group={preview} className="dept-preview-cover" />
          <div>
            <span className="dept-preview-label">Preview</span>
            <strong>{preview.name}</strong>
            <span>{preview.tagline}</span>
            <span className="dept-preview-meta">
              <Globe size={13} /> Public directory
            </span>
          </div>
        </div>

        <fieldset className="dept-section">
          <legend>About the department</legend>
          <div className="dept-grid">
            <label>
              Name
              <input
                {...nameField}
                onChange={(event) => {
                  void nameField.onChange(event);
                  if (!slugEdited)
                    setValue('slug', slugify(event.target.value), {
                      shouldValidate: Boolean(dirtyFields.slug || errors.slug),
                    });
                }}
                maxLength={200}
                required
                placeholder="e.g. Media"
                aria-invalid={Boolean(errors.name)}
                aria-describedby={errors.name ? 'dept-name-error' : undefined}
                autoFocus
              />
              <FormError id="dept-name-error" message={errors.name?.message} />
            </label>
            <label>
              Web address
              <span className="dept-slug">
                <span aria-hidden="true">/departments/</span>
                <input
                  {...slugField}
                  onChange={(event) => {
                    setSlugEdited(true);
                    void slugField.onChange(event);
                  }}
                  maxLength={100}
                  required
                  placeholder="media"
                  aria-invalid={Boolean(errors.slug)}
                  aria-describedby={
                    errors.slug ? 'dept-slug-hint dept-slug-error' : 'dept-slug-hint'
                  }
                />
              </span>
              <span className="dept-hint" id="dept-slug-hint">
                Filled in from the name. Lowercase letters, numbers and hyphens.
              </span>
              <FormError id="dept-slug-error" message={errors.slug?.message} />
            </label>
          </div>
          <label>
            Tagline
            <input
              {...register('tagline')}
              maxLength={500}
              required
              placeholder="e.g. Sound, streaming and visuals for every service"
              aria-invalid={Boolean(errors.tagline)}
              aria-describedby={errors.tagline ? 'dept-tagline-error' : undefined}
            />
            <FormError id="dept-tagline-error" message={errors.tagline?.message} />
          </label>
          <label>
            Description
            <textarea
              {...register('description')}
              rows={4}
              maxLength={5000}
              required
              placeholder="What does this team do, and who is it for?"
              aria-invalid={Boolean(errors.description)}
              aria-describedby={errors.description ? 'dept-description-error' : undefined}
            />
            <FormError id="dept-description-error" message={errors.description?.message} />
          </label>
          <label>
            <span>
              What we do <span className="dept-optional">Optional</span>
            </span>
            <textarea
              {...register('activities')}
              rows={3}
              placeholder={'Sunday sound desk\nLivestream production\nMonthly training'}
              aria-invalid={Boolean(errors.activities)}
              aria-describedby={
                errors.activities
                  ? 'dept-activities-hint dept-activities-error'
                  : 'dept-activities-hint'
              }
            />
            <span className="dept-hint" id="dept-activities-hint">
              One activity per line.
            </span>
            <FormError id="dept-activities-error" message={errors.activities?.message} />
          </label>
        </fieldset>

        <fieldset className="dept-section">
          <legend>Leadership</legend>
          {/* Only members can lead, and a new department has none yet. */}
          <p className="dept-hint">
            Choose a leader after you’ve added members: open the department’s Edit and pick one of
            them. The leader can moderate its wall, add events, plan the rota and approve requests.
          </p>
        </fieldset>

        <fieldset className="dept-section">
          <legend>How it looks</legend>
          <div className="dept-colour">
            <span className="dept-colour-label" id="dept-colour-label">
              Colour
            </span>
            <div className="dept-swatches" role="radiogroup" aria-labelledby="dept-colour-label">
              {hues.map((hue) => (
                <label key={hue.label} className="dept-swatch" title={hue.label}>
                  <input
                    type="radio"
                    name="dept-hue"
                    value={hue.value}
                    checked={(values.hue ?? '') === hue.value}
                    onChange={() => setValue('hue', hue.value, { shouldDirty: true })}
                  />
                  <span
                    style={
                      hue.value
                        ? {
                            background: `linear-gradient(135deg, hsl(${hue.value} 55% 18%), hsl(${hue.value} 50% 38%))`,
                          }
                        : undefined
                    }
                    aria-hidden="true"
                  />
                  <span className="sr-only">{hue.label}</span>
                </label>
              ))}
            </div>
          </div>
          <div>
            <ImageUpload
              label="Banner picture (optional)"
              folder="departments"
              value={values.image ?? ''}
              disabled={busy}
              hint="Shown on the department’s card and page. Without one, the colour above is used."
              onChange={(url) => {
                setImageFailed(false);
                setValue('image', url, {
                  shouldDirty: true,
                  shouldValidate: true,
                });
              }}
            />
            <FormError id="dept-image-error" message={errors.image?.message} />
          </div>
        </fieldset>
      </form>
    </Modal>
  );
}
