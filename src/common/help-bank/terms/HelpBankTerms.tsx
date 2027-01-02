import { useState } from 'react';
import { ShieldCheck } from 'lucide-react';
import { Loading } from '../../components/Loading';
import { ErrorState } from '../../components/StateMessage';
import { useHelpBankTerms } from './useHelpBankTerms';

/** What everyone agrees to before sharing, asking or showing interest. */
export function HelpBankTermsList() {
  return (
    <ul className="help-terms-list">
      <li>
        <strong>Be honest.</strong> Describe what you share truthfully, with a clear, fair price (0
        if it&rsquo;s free). The Help Bank is for helping one another, not for running a business.
      </li>
      <li>
        <strong>Arrange it yourselves, offline.</strong> Whoever shares something chooses how to be
        reached, on WhatsApp or by email. Once you show interest, you&rsquo;ll see it, and
        they&rsquo;ll see your name and email. Agree collection, payment or times between you;
        nothing is paid through the app.
      </li>
      <li>
        <strong>Agreements are between you.</strong> The church doesn&rsquo;t handle money, check
        items or vet services and rooms, and isn&rsquo;t responsible for what&rsquo;s exchanged.
      </li>
      <li>
        <strong>Stay safe.</strong> Meet somewhere public or at church, take someone with you to see
        a room, and never put bank details or your full address in a listing.
      </li>
      <li>
        <strong>Keep children and vulnerable adults safe.</strong> Anything involving them, like
        babysitting or tutoring, follows the church&rsquo;s safeguarding policy.
      </li>
      <li>
        <strong>Privacy.</strong> Contact details are shown only to the people involved in an offer,
        never on the listings. Who something went to stays between you, them and the Help Bank team.
      </li>
      <li>
        <strong>The team looks after it.</strong> The Help Bank team reviews every offer and can ask
        for changes or remove any. If something goes wrong, let them know.
      </li>
    </ul>
  );
}

/** A tick box to agree to the terms, for use inside another form. */
export function TermsCheckbox({
  checked,
  onChange,
}: {
  checked: boolean;
  onChange: (checked: boolean) => void;
}) {
  return (
    <label className="help-terms-check">
      <input
        type="checkbox"
        checked={checked}
        onChange={(event) => onChange(event.target.checked)}
      />
      I agree to the Help Bank terms
    </label>
  );
}

/**
 * Shows the terms, and the way to agree, to anyone who hasn't yet; once agreed, the page itself.
 * Sharing an offer and asking for help both sit behind it.
 */
export function HelpBankTermsGate({ children }: { children: React.ReactNode }) {
  const terms = useHelpBankTerms();
  const [agreed, setAgreed] = useState(false);
  if (!terms.signedIn || terms.accepted) return <>{children}</>;
  if (terms.error) return <ErrorState onRetry={terms.reload}>{terms.error}</ErrorState>;
  if (terms.loading) return <Loading>Loading…</Loading>;
  return (
    <section className="help-terms" aria-labelledby="help-terms-title">
      <h2 id="help-terms-title">
        <ShieldCheck size={24} aria-hidden="true" />
        Before you use the Help Bank
      </h2>
      <p>It only takes a moment, and you&rsquo;ll only be asked once.</p>
      <HelpBankTermsList />
      <TermsCheckbox checked={agreed} onChange={setAgreed} />
      <button
        className="btn"
        type="button"
        disabled={!agreed || terms.busy}
        onClick={() => {
          void terms.accept();
        }}
      >
        {terms.busy ? 'Saving…' : 'Agree and continue'}
      </button>
    </section>
  );
}
