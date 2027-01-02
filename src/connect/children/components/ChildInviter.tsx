import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from 'sonner';
import { applyServerErrors, formErrorMessage } from '../../../common/auth/formErrors';
import { FormError } from '../../../common/components/FormError';
import type { Child } from '../../../common/children/types';
import { type InviteForm, inviteSchema } from '../childForm';

/** Gives a child of 15 or over their own account. */
export function ChildInviter({
  child,
  onInvite,
  onDone,
}: {
  child: Child;
  onInvite: (email: string) => Promise<void>;
  onDone: () => void;
}) {
  const form = useForm<InviteForm>({
    resolver: zodResolver(inviteSchema),
    defaultValues: { email: '' },
  });
  const { errors, isSubmitting } = form.formState;
  const errorId = `child-${child.id}-invite-error`;

  const submit = form.handleSubmit(async ({ email }) => {
    try {
      await onInvite(email.trim());
    } catch (failure) {
      applyServerErrors(failure, ['email'], form.setError);
      toast.error(formErrorMessage(failure, 'Could not send the invitation.', ['email']));
    }
  });

  return (
    <form className="child-panel" onSubmit={submit} noValidate>
      <p>
        <strong>Give {child.firstName} their own account</strong>
        <small>
          We’ll email them a link to choose a password. Their birthday goes on their new profile,
          and they stay in your family. If they’ve already signed up, we’ll ask them to confirm it’s
          them.
        </small>
      </p>
      <label>
        Their email address
        <input
          placeholder="name@example.com"
          {...form.register('email')}
          type="email"
          autoComplete="off"
          aria-invalid={Boolean(errors.email)}
          aria-describedby={errors.email ? errorId : undefined}
        />
        <FormError id={errorId} message={errors.email?.message} />
      </label>
      <div className="child-actions">
        <button className="btn btn-small" type="submit" disabled={isSubmitting}>
          {isSubmitting ? 'Sending…' : 'Send invitation'}
        </button>
        <button className="btn btn-small btn-ghost" type="button" onClick={onDone}>
          Cancel
        </button>
      </div>
    </form>
  );
}
