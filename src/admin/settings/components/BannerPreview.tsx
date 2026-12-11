import { Info } from 'lucide-react';
import type { ChurchSettings } from '../../../common/settings/church';
import { tones } from '../churchSettingsOptions';
import '../../../common/layouts/SiteBanner.css';

/** The banner as it will look on the site. */
export function BannerPreview({ form }: { form: ChurchSettings }) {
  const Icon = tones.find((tone) => tone.value === form.bannerTone)?.icon ?? Info;
  return (
    <div className="church-settings-preview">
      <p className="church-settings-hint">Preview</p>
      <div className={`site-banner is-${form.bannerTone}`}>
        <span className="site-banner-icon" aria-hidden="true">
          <Icon size={18} />
        </span>
        <p>{form.bannerMessage}</p>
        {form.bannerLinkUrl && (
          <span className="site-banner-link">{form.bannerLinkLabel || 'Find out more'}</span>
        )}
      </div>
    </div>
  );
}
