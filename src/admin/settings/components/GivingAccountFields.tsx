import type { GivingAccount } from '../../../common/settings/church';
import { optionalText } from '../churchSettingsOptions';

type Props = { account: GivingAccount; onChange: (patch: Partial<GivingAccount>) => void };

/** Purpose, holder, bank details, reference and note of one bank account. */
export function GivingAccountFields({ account, onChange }: Props) {
  return (
    <>
      <div className="church-settings-row">
        <label>
          Purpose
          <input
            value={account.label}
            onChange={(event) => onChange({ label: event.target.value })}
            placeholder="Tithes and offerings"
            maxLength={80}
            required
          />
        </label>
        <label>
          Account name
          <input
            placeholder="e.g. RCCG Oasis of Life"
            value={account.accountName}
            onChange={(event) => onChange({ accountName: event.target.value })}
            maxLength={120}
            required
          />
        </label>
      </div>
      <div className="church-settings-row is-three">
        <label>
          Bank
          <input
            placeholder="e.g. Barclays"
            value={account.bank ?? ''}
            onChange={(event) => onChange({ bank: optionalText(event.target.value) })}
            maxLength={80}
          />
        </label>
        <label>
          Sort code
          <input
            value={account.sortCode ?? ''}
            onChange={(event) => onChange({ sortCode: optionalText(event.target.value) })}
            placeholder="12-34-56"
            maxLength={20}
            inputMode="numeric"
          />
        </label>
        <label>
          Account number
          <input
            placeholder="e.g. 12345678"
            value={account.accountNumber ?? ''}
            onChange={(event) => onChange({ accountNumber: optionalText(event.target.value) })}
            maxLength={34}
            inputMode="numeric"
          />
        </label>
      </div>
      <div className="church-settings-row">
        <label>
          Reference <span className="church-settings-hint">Optional</span>
          <input
            value={account.reference ?? ''}
            onChange={(event) => onChange({ reference: optionalText(event.target.value) })}
            placeholder="TITHE + your name"
            maxLength={60}
          />
        </label>
        <label>
          Note <span className="church-settings-hint">Optional</span>
          <input
            value={account.note ?? ''}
            onChange={(event) => onChange({ note: optionalText(event.target.value) })}
            placeholder="e.g. For the building fund"
            maxLength={300}
          />
        </label>
      </div>
    </>
  );
}
