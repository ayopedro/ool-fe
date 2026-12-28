import { Landmark, Plus } from 'lucide-react';
import type { GivingAccount } from '../../../common/settings/church';
import { emptyAccount } from '../churchSettingsOptions';
import type { ChurchSettingsForm } from '../useChurchSettingsForm';
import { GivingAccountFields } from './GivingAccountFields';
import { ListItemTools } from './ListItemTools';
import { SettingsCard } from './SettingsCard';
import { EmptyState } from '../../../common/components/StateMessage';

type Props = Pick<ChurchSettingsForm, 'set' | 'setItem' | 'moveItem'> & {
  accounts: GivingAccount[];
};

/** Bank details shown on the Give page. */
export function GivingAccounts({ accounts, set, setItem, moveItem }: Props) {
  return (
    <SettingsCard
      id="giving-settings"
      icon={Landmark}
      title="Bank account"
      description="The church&rsquo;s Barclays details for bank transfers. The first account is shown with each offering type and its reference; add more only if a fund has its own account."
    >
      {accounts.length === 0 && (
        <EmptyState size="inline">
          No accounts yet. The Give page asks people to contact the church instead.
        </EmptyState>
      )}
      {accounts.map((account, index) => (
        <fieldset className="church-settings-account" key={index}>
          <legend>{account.label || `Account ${index + 1}`}</legend>
          <ListItemTools
            index={index}
            count={accounts.length}
            removeLabel={`Remove ${account.label || 'this account'}`}
            onMove={(by) => moveItem('givingAccounts', index, by)}
            onRemove={() =>
              set(
                'givingAccounts',
                accounts.filter((_, i) => i !== index),
              )
            }
          />
          <GivingAccountFields
            account={account}
            onChange={(patch) => setItem('givingAccounts', index, patch)}
          />
        </fieldset>
      ))}
      {accounts.length < 12 && (
        <button
          className="admin-outline-button"
          type="button"
          onClick={() => set('givingAccounts', [...accounts, emptyAccount()])}
        >
          <Plus size={16} aria-hidden="true" />
          Add an account
        </button>
      )}
    </SettingsCard>
  );
}
