import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { z } from 'zod';
import { FormError } from '../../../common/components/FormError';
import { errorMessage } from '../../../common/lib/errors';
import { addSpouseWithoutAccount, type SpouseState } from '../../../common/spouse/api';

const name = (label: string) =>
  z.string().trim().min(1, `${label} is required.`).max(30, 'Use 30 characters or fewer.');
const schema = z.object({
  firstName: name('First name'),
  lastName: name('Last name'),
  email: z.union([z.literal(''), z.string().trim().email('Enter a valid email address.').max(320)]),
});
type Form = z.infer<typeof schema>;

/** A spouse who has no account: their name, and optionally the email they'd sign up with. */
export function SpouseWithoutAccountForm({
  current,
  onChange,
  onCancel,
}: {
  current?: { firstName: string; lastName: string; email: string | null } | null;
  onChange: (state: SpouseState) => void;
  onCancel: () => void;
}) {
  const form = useForm<Form>({
    resolver: zodResolver(schema),
    defaultValues: {
      firstName: current?.firstName ?? '',
      lastName: current?.lastName ?? '',
      email: current?.email ?? '',
    },
  });
  const { errors, isSubmitting } = form.formState;

  const submit = form.handleSubmit(async (values) => {
    try {
      const state = await addSpouseWithoutAccount({
        firstName: values.firstName.trim(),
        lastName: values.lastName.trim(),
        ...(values.email ? { email: values.email.trim() } : {}),
      });
      onChange(state);
      toast.success(
        state.alreadyHasAccount
          ? `${values.firstName} already has an account, so we’ve asked them to confirm.`
          : `${values.firstName} was added as your spouse.`,
      );
    } catch (failure) {
      toast.error(errorMessage(failure, 'Could not save your spouse.'));
    }
  });

  return (
    <form className="spouse-ask" onSubmit={(event) => void submit(event)} noValidate>
      <p>
        <strong>Your spouse, without an account</strong>
        <small>
          They’ll show with you in your family. Add their email if you like: when they sign up with
          it, they’ll be asked to confirm you’re married. Only you see it.
        </small>
      </p>
      <div className="profile-fields">
        <label>
          First name
          <input
            placeholder="e.g. John"
            {...form.register('firstName')}
            autoComplete="off"
            aria-invalid={Boolean(errors.firstName)}
            aria-describedby={errors.firstName ? 'spouse-first-error' : undefined}
          />
          <FormError id="spouse-first-error" message={errors.firstName?.message} />
        </label>
        <label>
          Last name
          <input
            placeholder="e.g. Hart"
            {...form.register('lastName')}
            autoComplete="off"
            aria-invalid={Boolean(errors.lastName)}
            aria-describedby={errors.lastName ? 'spouse-last-error' : undefined}
          />
          <FormError id="spouse-last-error" message={errors.lastName?.message} />
        </label>
        <label>
          Their email (optional)
          <input
            placeholder="name@example.com"
            {...form.register('email')}
            type="email"
            autoComplete="off"
            aria-invalid={Boolean(errors.email)}
            aria-describedby={errors.email ? 'spouse-email-error' : undefined}
          />
          <FormError id="spouse-email-error" message={errors.email?.message} />
        </label>
      </div>
      <div className="child-actions">
        <button className="btn btn-small" type="submit" disabled={isSubmitting}>
          {isSubmitting ? 'Saving…' : 'Save'}
        </button>
        <button className="btn btn-small btn-ghost" type="button" onClick={onCancel}>
          Cancel
        </button>
      </div>
    </form>
  );
}
