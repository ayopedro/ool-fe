import { LegalPage, type LegalSection } from './LegalPage';
import { TermsCommunity } from '../components/legal/TermsCommunity';
import { TermsService } from '../components/legal/TermsService';

/** Keep in step with TERMS_VERSION in the API: changing it asks everyone to agree again. */
const UPDATED = '5 December 2026';

const sections: LegalSection[] = [
  { id: 'about', title: 'About these terms' },
  { id: 'your-account', title: 'Your account' },
  { id: 'community', title: 'Our community guidelines' },
  { id: 'not-allowed', title: 'What isn’t allowed' },
  { id: 'reporting', title: 'Reporting and blocking' },
  { id: 'what-you-post', title: 'What you post' },
  { id: 'giving', title: 'Giving' },
  { id: 'church-content', title: 'Sermons and church content' },
  { id: 'the-service', title: 'The website and app' },
  { id: 'ending', title: 'Leaving, and suspended accounts' },
  { id: 'changes', title: 'Changes to these terms' },
  { id: 'contact', title: 'Contact us' },
];

/**
 * The terms of use and community guidelines for the website and the Oasis
 * Connect app. Everyone agrees to them when they sign up.
 */
export function Terms() {
  return (
    <LegalPage
      eyebrow="Terms"
      title="Terms of use"
      summary="The ground rules for using this website and the Oasis Connect app, so that everyone can share safely."
      updated={UPDATED}
      lead="The website and app are a place for our church family to pray for, encourage and look after one another. By creating an account you agree to these terms. Please read them, especially the community guidelines: they apply to everything you post."
      sections={sections}
    >
      <TermsCommunity />
      <TermsService />
    </LegalPage>
  );
}
