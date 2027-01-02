import { useState } from 'react';
import { toast } from 'sonner';
import { errorMessage } from '../../../common/lib/errors';
import { setFamilyName, type SpouseState } from '../../../common/spouse/api';

const AUTOMATIC = '';

/**
 * The family name a couple goes by, chosen from their surnames: "Carter", "Shaw-Carter" or
 * "Carter & Shaw-Carter". Shown only when there's a choice; it's the couple's, so either can change it.
 */
export function FamilyName({
  state,
  onChange,
}: {
  state: SpouseState;
  onChange: (next: SpouseState) => void;
}) {
  const [busy, setBusy] = useState(false);
  const options = state.familyNameOptions ?? [];
  if (!state.familyNameShown || options.length < 2) return null;

  async function choose(value: string) {
    setBusy(true);
    try {
      const next = await setFamilyName(value || null);
      onChange(next);
      toast.success(`You’re the ${next.familyNameShown ?? 'family'} now.`);
    } catch (failure) {
      toast.error(errorMessage(failure, 'Could not change your family name.'));
    } finally {
      setBusy(false);
    }
  }

  return (
    <label className="family-name">
      Family name
      <select
        value={state.familyName ?? AUTOMATIC}
        disabled={busy}
        onChange={(event) => void choose(event.target.value)}
      >
        <option value={AUTOMATIC}>Choose for us</option>
        {options.map((option) => (
          <option key={option} value={option}>
            {option} family
          </option>
        ))}
      </select>
      <small>
        How the church lists your family. It’s for both of you: either of you can change it.
      </small>
    </label>
  );
}
