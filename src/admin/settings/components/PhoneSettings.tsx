import { Phone } from 'lucide-react';
import type { ChurchSettings } from '../../../common/settings/church';
import { optionalText } from '../churchSettingsOptions';
import type { ChurchSettingsForm } from '../useChurchSettingsForm';
import { SettingsCard } from './SettingsCard';

const lines = [
  {
    key: 'churchPhone',
    label: 'Main church number',
    placeholder: '+44 23 8254 9777',
    hint: 'Visit, events, groups, giving and the footer.',
  },
  {
    key: 'carePhone',
    label: 'Pastoral care line',
    placeholder: 'Uses the main number',
    hint: 'Care, counselling and the Help Bank.',
  },
  {
    key: 'intercessorPhone',
    label: 'Prayer line',
    placeholder: 'Uses the main number',
    hint: 'For praying with an intercessor.',
  },
] as const;

/** The numbers behind every “Call…” button. */
export function PhoneSettings({
  form,
  set,
}: {
  form: ChurchSettings;
  set: ChurchSettingsForm['set'];
}) {
  return (
    <SettingsCard
      id="phone-settings"
      icon={Phone}
      title="Phone numbers"
      description="Every “Call…” button on the website uses these. Leave one empty to use the church&rsquo;s main number."
    >
      <div className="church-settings-row is-three">
        {lines.map(({ key, label, placeholder, hint }) => (
          <label key={key}>
            {label}
            <input
              type="tel"
              value={form[key] ?? ''}
              onChange={(event) => set(key, optionalText(event.target.value))}
              placeholder={placeholder}
              maxLength={30}
            />
            <span className="church-settings-hint">{hint}</span>
          </label>
        ))}
      </div>
    </SettingsCard>
  );
}
