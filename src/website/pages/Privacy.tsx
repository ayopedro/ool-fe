import { useChurchProfile } from '../../common/settings/churchProfile';
import { LegalPage, type LegalSection } from './LegalPage';
import { PrivacyCollection } from '../components/legal/PrivacyCollection';
import { PrivacySharing } from '../components/legal/PrivacySharing';
import { PrivacyRights } from '../components/legal/PrivacyRights';

const UPDATED = '7 December 2026';

const sections: LegalSection[] = [
  { id: 'who-we-are', title: 'Who we are' },
  { id: 'what-we-collect', title: 'What we collect' },
  { id: 'faith-and-health', title: 'Faith, health and other sensitive information' },
  { id: 'how-we-use-it', title: 'How we use it, and why we’re allowed to' },
  { id: 'who-can-see-it', title: 'Who can see what you share' },
  { id: 'who-helps-us', title: 'Services that help us' },
  { id: 'how-long', title: 'How long we keep it' },
  { id: 'your-choices', title: 'Your choices and rights' },
  { id: 'keeping-it-safe', title: 'Keeping it safe' },
  { id: 'children', title: 'Children and young people' },
  { id: 'changes', title: 'Changes to this policy' },
  { id: 'contact', title: 'Contact us' },
];

/**
 * How the church handles personal information on the website and in the
 * Oasis Connect app. Written for church members and visitors, in plain words.
 */
export function Privacy() {
  const church = useChurchProfile();
  return (
    <LegalPage
      title="Your privacy"
      summary={
        <>
          How {church.name} looks after the information you share with us on this website and in the
          Oasis Connect app.
        </>
      }
      updated={UPDATED}
      lead="We are a church family, and we want you to feel safe sharing with us. We only ask for what we need to welcome you, keep in touch and care for one another. We never sell your information or use it for advertising."
      sections={sections}
    >
      <PrivacyCollection />
      <PrivacySharing />
      <PrivacyRights />
    </LegalPage>
  );
}
