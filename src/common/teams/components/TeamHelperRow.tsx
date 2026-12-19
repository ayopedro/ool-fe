import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { errorMessage } from '../../lib/errors';
import {
  PERMISSION_LABELS,
  setTeamHelper,
  type HelperTeamKind,
  type TeamHelper,
  type TeamPermission,
} from '../helpers';

type Values = Record<TeamPermission, boolean>;

/** One member and what the leader has handed them, saved when the leader presses Save. */
export function TeamHelperRow({
  kind,
  teamId,
  helper,
  available,
  onSaved,
}: {
  kind: HelperTeamKind;
  teamId: string;
  helper: TeamHelper;
  available: TeamPermission[];
  onSaved: (helper: TeamHelper) => void;
}) {
  const name = `${helper.firstName} ${helper.lastName}`;
  const defaults = Object.fromEntries(
    available.map((permission) => [permission, helper.permissions.includes(permission)]),
  ) as Values;
  const {
    register,
    handleSubmit,
    reset,
    formState: { isDirty, isSubmitting },
  } = useForm<Values>({ defaultValues: defaults });

  const save = handleSubmit(async (values) => {
    const permissions = available.filter((permission) => values[permission]);
    try {
      const saved = await setTeamHelper(kind, teamId, helper.memberId, permissions);
      reset(Object.fromEntries(available.map((p) => [p, saved.permissions.includes(p)])));
      onSaved({ ...helper, permissions: saved.permissions });
      toast.success(
        saved.permissions.length ? `Saved what ${name} can do.` : `${name} is no longer a helper.`,
      );
    } catch (failure) {
      toast.error(errorMessage(failure, `What ${name} can do could not be saved.`));
    }
  });

  return (
    <li className="team-helper">
      <form onSubmit={(event) => void save(event)} aria-label={name}>
        <strong>{name}</strong>
        <div className="team-helper-options">
          {available.map((permission) => (
            <label key={permission} title={PERMISSION_LABELS[permission].hint}>
              <input type="checkbox" {...register(permission)} />
              {PERMISSION_LABELS[permission].label}
            </label>
          ))}
        </div>
        <button
          className="btn btn-small"
          type="submit"
          disabled={!isDirty || isSubmitting}
          aria-label={`Save what ${name} can do`}
        >
          {isSubmitting ? 'Saving…' : 'Save'}
        </button>
      </form>
    </li>
  );
}
