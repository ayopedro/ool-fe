import { Controller, useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { type MemberOption, MemberSelect } from '../../../common/components/MemberSelect';
import { FormError } from '../../../common/components/FormError';
import type { Child } from '../../../common/children/types';
import { errorMessage } from '../../../common/lib/errors';

type Form = { member: MemberOption | null };

/** Adds another member, such as the other parent, to look after a child. */
export function GuardianAdder({
  child,
  onAdd,
  onDone,
}: {
  child: Child;
  onAdd: (member: MemberOption) => Promise<void>;
  onDone: () => void;
}) {
  const form = useForm<Form>({ defaultValues: { member: null } });
  const { errors, isSubmitting } = form.formState;
  const labelId = `child-${child.id}-guardian-label`;
  const errorId = `child-${child.id}-guardian-error`;

  const submit = form.handleSubmit(async ({ member }) => {
    if (!member) return;
    try {
      await onAdd(member);
      onDone();
    } catch (failure) {
      toast.error(errorMessage(failure, 'Could not add them.'));
    }
  });

  return (
    <form className="child-panel" onSubmit={submit} noValidate>
      <p id={labelId}>
        <strong>Add another parent or guardian</strong>
        <small>
          They’ll see {child.firstName}’s details and birthday, and can change or remove them.
        </small>
      </p>
      <Controller
        control={form.control}
        name="member"
        rules={{ validate: (value) => Boolean(value) || 'Choose a member.' }}
        render={({ field }) => (
          <MemberSelect
            value={field.value}
            onChange={field.onChange}
            labelledBy={labelId}
            disabled={isSubmitting}
            invalid={Boolean(errors.member)}
            describedBy={errors.member ? errorId : undefined}
          />
        )}
      />
      <FormError id={errorId} message={errors.member?.message} />
      <div className="child-actions">
        <button className="btn btn-small" type="submit" disabled={isSubmitting}>
          {isSubmitting ? 'Adding…' : 'Add'}
        </button>
        <button className="btn btn-small btn-ghost" type="button" onClick={onDone}>
          Cancel
        </button>
      </div>
    </form>
  );
}
