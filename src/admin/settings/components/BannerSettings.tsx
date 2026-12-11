import { Megaphone } from 'lucide-react';
import type { ChurchSettings } from '../../../common/settings/church';
import { optionalText, tones } from '../churchSettingsOptions';
import type { ChurchSettingsForm } from '../useChurchSettingsForm';
import { BannerPreview } from './BannerPreview';
import { SettingsCard } from './SettingsCard';

const audiences: { value: ChurchSettings['bannerAudience']; label: string }[] = [
  { value: 'everyone', label: 'Everyone' },
  { value: 'members', label: 'Signed-in members' },
];

/** The message shown at the top of every page. */
export function BannerSettings({
  form,
  set,
}: {
  form: ChurchSettings;
  set: ChurchSettingsForm['set'];
}) {
  return (
    <SettingsCard
      id="banner-settings"
      icon={Megaphone}
      title="Notification banner"
      description="A short message at the top of every page, such as a change of service time."
      action={
        <label className="admin-switch">
          <input
            type="checkbox"
            checked={form.bannerEnabled}
            onChange={(event) => set('bannerEnabled', event.target.checked)}
          />{' '}
          {form.bannerEnabled ? 'Showing' : 'Off'}
        </label>
      }
    >
      <label>
        Message
        <textarea
          rows={2}
          maxLength={280}
          value={form.bannerMessage ?? ''}
          onChange={(event) => set('bannerMessage', event.target.value)}
          placeholder="e.g. This Sunday we have one combined service at 10am."
        />
        <span className="church-settings-hint">{(form.bannerMessage ?? '').length}/280</span>
      </label>
      <fieldset className="church-settings-tones">
        <legend>Style</legend>
        {tones.map(({ value, label, icon: Icon }) => (
          <label key={value} className={form.bannerTone === value ? 'is-selected' : undefined}>
            <input
              type="radio"
              name="tone"
              checked={form.bannerTone === value}
              onChange={() => set('bannerTone', value)}
            />
            <Icon size={16} aria-hidden="true" />
            {label}
          </label>
        ))}
      </fieldset>
      <fieldset className="church-settings-tones">
        <legend>Who sees it</legend>
        {audiences.map(({ value, label }) => (
          <label key={value} className={form.bannerAudience === value ? 'is-selected' : undefined}>
            <input
              type="radio"
              name="audience"
              checked={form.bannerAudience === value}
              onChange={() => set('bannerAudience', value)}
            />
            {label}
          </label>
        ))}
      </fieldset>
      <div className="church-settings-row">
        <label>
          Link <span className="church-settings-hint">Optional</span>
          <input
            value={form.bannerLinkUrl ?? ''}
            onChange={(event) => set('bannerLinkUrl', optionalText(event.target.value))}
            placeholder="/events or https://…"
            maxLength={500}
          />
        </label>
        <label>
          Link text
          <input
            value={form.bannerLinkLabel ?? ''}
            onChange={(event) => set('bannerLinkLabel', optionalText(event.target.value))}
            placeholder="Find out more"
            maxLength={40}
            disabled={!form.bannerLinkUrl}
          />
        </label>
      </div>
      {form.bannerMessage?.trim() && <BannerPreview form={form} />}
    </SettingsCard>
  );
}
