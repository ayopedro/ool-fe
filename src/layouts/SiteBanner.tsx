import { useContext, useState } from 'react';
import { Link } from 'react-router-dom';
import { Info, Megaphone, PartyPopper, X } from 'lucide-react';
import { AuthContext } from '../auth/useAuth';
import { useChurchSettings } from '../settings/church';
import './SiteBanner.css';

const storageKey = 'ool-dismissed-banner';

function dismissedVersion() {
  try {
    return localStorage.getItem(storageKey);
  } catch {
    return null;
  }
}

const icons = { info: Info, celebration: PartyPopper, urgent: Megaphone };

/** The message admins set in Church settings. Dismissing hides it until the banner changes. */
export function SiteBanner() {
  const userId = useContext(AuthContext)?.user?.id ?? '';
  const settings = useChurchSettings(userId);
  const [dismissed, setDismissed] = useState(dismissedVersion);
  const banner = settings?.banner;
  if (!banner || dismissed === banner.version) return null;
  const Icon = icons[banner.tone] ?? Info;
  const external = banner.linkUrl?.startsWith('https://');
  return (
    <div className={`site-banner is-${banner.tone}`} role="region" aria-label="Church announcement">
      <span className="site-banner-icon" aria-hidden="true">
        <Icon size={18} />
      </span>
      <p>{banner.message}</p>
      {banner.linkUrl &&
        (external ? (
          <a className="site-banner-link" href={banner.linkUrl} target="_blank" rel="noreferrer">
            {banner.linkLabel || 'Find out more'}
          </a>
        ) : (
          <Link className="site-banner-link" to={banner.linkUrl}>
            {banner.linkLabel || 'Find out more'}
          </Link>
        ))}
      <button
        className="site-banner-close"
        type="button"
        aria-label="Dismiss this message"
        onClick={() => {
          try {
            localStorage.setItem(storageKey, banner.version);
          } catch {
            /* still hide it for this visit */
          }
          setDismissed(banner.version);
        }}
      >
        <X size={16} aria-hidden="true" />
      </button>
    </div>
  );
}
