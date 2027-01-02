import { LegalPage, type LegalSection } from './LegalPage';
import { TermsCommunity } from '../components/legal/TermsCommunity';
import { TermsService } from '../components/legal/TermsService';

/**
 * When these terms last changed. Changing TERMS_VERSION in the API as well asks everyone to agree
 * again: do that only for changes people need to agree to.
 */
const UPDATED = '2 January 2027';

const sections: LegalSection[] = [
  { id: 'about', title: 'About these terms' },
  { id: 'your-account', title: 'Your account' },
  { id: 'community', title: 'Our community guidelines' },
  { id: 'not-allowed', title: 'What isn’t allowed' },
  { id: 'reporting', title: 'Reporting and blocking' },
  { id: 'what-you-post', title: 'What you post' },
  { id: 'help-bank', title: 'The Help Bank' },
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
