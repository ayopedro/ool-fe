import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { type MemberOption, RequiredMemberField } from '../../../common/components/MemberSelect';
import { errorMessage } from '../../../common/lib/errors';
import type { SpouseState } from '../../../common/spouse/api';
import { askSpouse } from '../../../common/spouse/api';

type Form = { member: MemberOption | null };

/** Picks the member they're married to and asks them to confirm. */
export function SpouseAsk({
  onChange,
  joinedName,
}: {
  onChange: (state: SpouseState) => void;
  /** A spouse added without an account: once they've joined, they can be found here. */
  joinedName?: string;
}) {
  const form = useForm<Form>({ defaultValues: { member: null } });
  const { isSubmitting } = form.formState;

  const submit = form.handleSubmit(async ({ member }) => {
    if (!member) return;
    try {
      const state = await askSpouse(member.id);
      onChange(state);
      form.reset({ member: null });
      toast.success(
        state.spouse
          ? `You and ${member.name} are now linked as a couple.`
          : `We’ve asked ${member.name} to confirm.`,
      );
    } catch (failure) {
      toast.error(errorMessage(failure, 'Could not send the request.'));
    }
  });

  return (
    <form className="spouse-ask" onSubmit={(event) => void submit(event)} noValidate>
      <p id="spouse-ask-label">
        <strong>{joinedName ? `Has ${joinedName} joined?` : 'Add your spouse'}</strong>
        <small>
          {joinedName
            ? 'Find them here to link your accounts. They’ll be asked to confirm.'
            : 'Find them among the members. They’ll be asked to confirm. Once they do, your anniversary shows once with both your names, and you can add each other as your children’s parent.'}
        </small>
      </p>
      <RequiredMemberField
        control={form.control}
        labelledBy="spouse-ask-label"
        disabled={isSubmitting}
      />
      <button className="btn btn-small" type="submit" disabled={isSubmitting}>
        {isSubmitting ? 'Sending…' : 'Ask them to confirm'}
      </button>
    </form>
  );
}
