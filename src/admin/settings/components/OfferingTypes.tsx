import { CreditCard, Plus } from 'lucide-react';
import type { GivingReason } from '../../../common/settings/church';
import { suggestedReasons } from '../churchSettingsOptions';
import type { ChurchSettingsForm } from '../useChurchSettingsForm';
import { ListItemTools } from './ListItemTools';
import { OfferingTypeFields } from './OfferingTypeFields';
import { SettingsCard } from './SettingsCard';
import { EmptyState } from '../../../common/components/StateMessage';

type Props = Pick<ChurchSettingsForm, 'set' | 'setItem' | 'moveItem'> & { reasons: GivingReason[] };

const suggested = (label: string): GivingReason => ({
  label,
  description: null,
  url: null,
  reference: label
    .toUpperCase()
    .replace(/[^A-Z0-9]+/g, ' ')
    .trim()
    .slice(0, 18),
});

/** The offerings people can choose between on the Give page. */
export function OfferingTypes({ reasons, set, setItem, moveItem }: Props) {
  const unused = suggestedReasons.filter(
    (label) => !reasons.some((reason) => reason.label.toLowerCase() === label.toLowerCase()),
  );
  return (
    <SettingsCard
      id="giving-reasons-settings"
      icon={CreditCard}
      title="Offering types"
      description="Create the offerings people can give to: tithe, Sunday offering, thanksgiving and any others. They choose one on the Give page. Each can have an online payment link (for example a Barclaycard “Pay by Link” where the giver chooses the amount) and a reference for bank transfers."
    >
      <div
        className="church-settings-suggestions"
        role="group"
        aria-label="Add a common offering type"
      >
        {unused.map((label) => (
          <button
            key={label}
            type="button"
            onClick={() => set('givingReasons', [...reasons, suggested(label)])}
          >
            <Plus size={16} aria-hidden="true" />
            {label}
          </button>
        ))}
      </div>
      {reasons.length === 0 && (
        <EmptyState size="inline">
          No offering types yet. Add the common ones above, or create your own below.
        </EmptyState>
      )}
      {reasons.map((reason, index) => (
        <fieldset className="church-settings-account" key={index}>
          <legend>{reason.label || `Offering type ${index + 1}`}</legend>
          <ListItemTools
            index={index}
            count={reasons.length}
            removeLabel={`Remove ${reason.label || 'this reason'}`}
            onMove={(by) => moveItem('givingReasons', index, by)}
            onRemove={() =>
              set(
                'givingReasons',
                reasons.filter((_, i) => i !== index),
              )
            }
          />
          <OfferingTypeFields
            reason={reason}
            onChange={(patch) => setItem('givingReasons', index, patch)}
          />
        </fieldset>
      ))}
      {reasons.length < 16 && (
        <button
          className="admin-outline-button"
          type="button"
          onClick={() =>
            set('givingReasons', [
              ...reasons,
              { label: '', description: null, url: null, reference: null },
            ])
          }
        >
          <Plus size={16} aria-hidden="true" />
          Create an offering type
        </button>
      )}
    </SettingsCard>
  );
}
