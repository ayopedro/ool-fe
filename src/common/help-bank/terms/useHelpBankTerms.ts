import { useState } from 'react';
import { toast } from 'sonner';
import { useAuth } from '../../auth/useAuth';
import { useLoad } from '../../hooks/useLoad';
import { errorMessage } from '../../lib/errors';
import { acceptHelpBankTerms, getHelpBankTerms } from '../api/help-bank';

/**
 * Whether the signed-in person has agreed to the current Help Bank terms, and the way to agree.
 * Signed-out visitors aren't asked: they sign in first.
 */
export function useHelpBankTerms() {
  const { user } = useAuth();
  const terms = useLoad(
    ['help-bank', 'terms', user?.id],
    getHelpBankTerms,
    'The Help Bank terms could not be loaded.',
    { enabled: Boolean(user) },
  );
  const [busy, setBusy] = useState(false);

  /** Records the agreement; resolves true once saved. */
  async function accept() {
    setBusy(true);
    try {
      terms.setData(await acceptHelpBankTerms());
      return true;
    } catch (failure) {
      toast.error(errorMessage(failure, 'Your agreement could not be saved. Please try again.'));
      return false;
    } finally {
      setBusy(false);
    }
  }

  return {
    signedIn: Boolean(user),
    accepted: terms.data?.accepted ?? false,
    loading: Boolean(user) && !terms.data && !terms.error,
    error: terms.error,
    reload: terms.reload,
    busy,
    accept,
  };
}
