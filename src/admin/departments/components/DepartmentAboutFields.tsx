import { FormError } from '../../../common/components/FormError';
import type { DepartmentCreateState } from '../useDepartmentCreate';

/** A new department's name, web address and what it's about. */
export function DepartmentAboutFields({ create }: { create: DepartmentCreateState }) {
  const { register } = create.form;
  const { errors } = create.form.formState;
  return (
    <fieldset className="dept-section">
      <legend>About the department</legend>
      <div className="dept-grid">
        <label>
          Name
          <input
            {...create.nameField}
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
              {...create.slugField}
              maxLength={100}
              required
              placeholder="media"
              aria-invalid={Boolean(errors.slug)}
              aria-describedby={errors.slug ? 'dept-slug-hint dept-slug-error' : 'dept-slug-hint'}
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
  );
}
