import { useContext, useState } from 'react';
import { AuthContext } from '../../../common/auth/useAuth';
import { useChurchPhone } from '../../../common/settings/church';
import { PrayerForm } from '../components/PrayerForm';
import { PrayerIntro } from '../components/PrayerIntro';
import { PrayerSent } from '../components/PrayerSent';
import '../../../common/site/pages/ChurchPages.css';
import '../../../common/prayer/pages/Prayer.css';

export function PrayerRequest() {
  const user = useContext(AuthContext)?.user ?? null;
  const profileName = user?.profile
    ? `${user.profile.firstName} ${user.profile.lastName}`.trim()
    : null;
  const phone = useChurchPhone('prayer');
  const [sent, setSent] = useState(false);

  return (
    <>
      <div className="church-page-hero" data-eyebrow="Prayer">
        <h1>How can we pray with you?</h1>
        <p>We would love to stand with you in prayer.</p>
      </div>
      <section className="section prayer-layout">
        <PrayerIntro signedIn={Boolean(profileName)} phone={phone} />

        <div className="prayer-card">
          {sent ? (
            <PrayerSent onAgain={() => setSent(false)} />
          ) : (
            <PrayerForm profileName={profileName} onSent={setSent} />
          )}
        </div>
      </section>
    </>
  );
}
