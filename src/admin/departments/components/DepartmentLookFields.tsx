import { FormError } from '../../../common/components/FormError';
import { ImageUpload } from '../../components/ImageUpload';
import { hues } from '../departmentForm';
import type { DepartmentCreateState } from '../useDepartmentCreate';

/** A new department's colour and banner picture. */
export function DepartmentLookFields({ create }: { create: DepartmentCreateState }) {
  const { values, busy, form } = create;
  return (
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
                onChange={() => form.setValue('hue', hue.value, { shouldDirty: true })}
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
          hint="Shown on the department&rsquo;s card and page. Without one, the colour above is used."
          onChange={create.setImage}
        />
        <FormError id="dept-image-error" message={form.formState.errors.image?.message} />
      </div>
    </fieldset>
  );
}
