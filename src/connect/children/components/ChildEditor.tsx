import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from 'sonner';
import { applyServerErrors, formErrorMessage } from '../../../common/auth/formErrors';
import { FormError } from '../../../common/components/FormError';
import type { Child } from '../../../common/children/types';
import { type ChildForm, type ChildValues, childSchema, childToForm } from '../childForm';

const fields: (keyof ChildForm)[] = ['firstName', 'lastName', 'dateOfBirth', 'birthdayShared'];
const today = () => new Date().toLocaleDateString('en-CA');

/** Adds a child, or changes their details and whether their birthday is shared. */
export function ChildEditor({
  child,
  lastName,
  onSave,
  onCancel,
  canShare = true,
  spouseName,
}: {
  child: Child | null;
  /** Their confirmed spouse, offered as a new child's other parent. */
  spouseName?: string;
  /** Only guardians can share a birthday. Admins can still stop sharing one. */
  canShare?: boolean;
  /** Suggested surname for a new child. */
  lastName?: string;
  onSave: (values: ChildValues) => Promise<void>;
  onCancel: () => void;
}) {
  const form = useForm<ChildForm>({
    resolver: zodResolver(childSchema),
    defaultValues: childToForm(child, lastName),
  });
  const { register, formState } = form;
  const { errors, isSubmitting } = formState;
  const id = child?.id ?? 'new';

  const submit = form.handleSubmit(async (values) => {
    try {
      await onSave({
        firstName: values.firstName.trim(),
        lastName: values.lastName.trim(),
        dateOfBirth: values.dateOfBirth,
        birthdayShared: values.birthdayShared,
        // Only a new child can be added with their spouse, and only when they have one.
        ...(!child && spouseName ? { withSpouse: values.withSpouse } : {}),
      });
    } catch (failure) {
      applyServerErrors(failure, fields, form.setError);
      toast.error(formErrorMessage(failure, 'Could not save these details.', fields));
    }
  });

  return (
    <form className="child-editor" onSubmit={submit} noValidate>
      <div className="profile-fields">
        <label>
          First name
          <input
            {...register('firstName')}
            autoComplete="off"
            aria-invalid={Boolean(errors.firstName)}
            aria-describedby={errors.firstName ? `child-${id}-first-error` : undefined}
          />
          <FormError id={`child-${id}-first-error`} message={errors.firstName?.message} />
        </label>
        <label>
          Last name
          <input
            {...register('lastName')}
            autoComplete="off"
            aria-invalid={Boolean(errors.lastName)}
            aria-describedby={errors.lastName ? `child-${id}-last-error` : undefined}
          />
          <FormError id={`child-${id}-last-error`} message={errors.lastName?.message} />
        </label>
        <label>
          Date of birth
          <input
            {...register('dateOfBirth')}
            type="date"
            max={today()}
            aria-invalid={Boolean(errors.dateOfBirth)}
            aria-describedby={errors.dateOfBirth ? `child-${id}-birth-error` : undefined}
          />
          <FormError id={`child-${id}-birth-error`} message={errors.dateOfBirth?.message} />
        </label>
      </div>
      {(canShare || child?.birthdayShared) && (
        <label className="child-share">
          <span>
            <strong>Celebrate their birthday with the church</strong>
            <small>
              Members will see their name and birthday on the feed and calendar, and can send you
              wishes. Only the day and month are shown, never the year or their age.
            </small>
          </span>
          <input {...register('birthdayShared')} type="checkbox" />
        </label>
      )}
      {!child && spouseName && (
        <label className="child-share">
          <span>
            <strong>Add {spouseName} as a parent too</strong>
            <small>They’ll see and can update this child’s details, just like you.</small>
          </span>
          <input {...register('withSpouse')} type="checkbox" />
        </label>
      )}
      <div className="child-actions">
        <button className="btn btn-small" type="submit" disabled={isSubmitting}>
          {isSubmitting ? 'Saving…' : child ? 'Save' : 'Add child'}
        </button>
        <button className="btn btn-small btn-ghost" type="button" onClick={onCancel}>
          Cancel
        </button>
      </div>
    </form>
  );
}
