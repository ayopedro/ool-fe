import type { GivingReason } from '../../../common/settings/church';
import { optionalText } from '../churchSettingsOptions';

type Props = { reason: GivingReason; onChange: (patch: Partial<GivingReason>) => void };

/** Name, bank reference, payment link and description of one offering type. */
export function OfferingTypeFields({ reason, onChange }: Props) {
  return (
    <>
      <div className="church-settings-row">
        <label>
          Name
          <input
            value={reason.label}
            onChange={(event) => onChange({ label: event.target.value })}
            placeholder="Tithe"
            maxLength={80}
          />
        </label>
        <label>
          Bank reference <span className="church-settings-hint">Optional, up to 18 characters</span>
          <input
            value={reason.reference ?? ''}
            onChange={(event) =>
              onChange({ reference: optionalText(event.target.value.toUpperCase()) })
            }
            placeholder="TITHE"
            maxLength={18}
          />
        </label>
      </div>
      <label>
        Online payment link <span className="church-settings-hint">Optional</span>
        <input
          type="url"
          value={reason.url ?? ''}
          onChange={(event) => onChange({ url: optionalText(event.target.value.trim()) })}
          placeholder="https://…"
          maxLength={500}
        />
      </label>
      <label>
        Short description <span className="church-settings-hint">Optional</span>
        <input
          value={reason.description ?? ''}
          onChange={(event) => onChange({ description: optionalText(event.target.value) })}
          placeholder="e.g. A tenth of your income, given to God"
          maxLength={160}
        />
      </label>
    </>
  );
}
