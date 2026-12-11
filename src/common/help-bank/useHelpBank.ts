import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { useAuth } from '../auth/useAuth';
import { errorMessage } from '../lib/errors';
import { showInterest, withdrawInterest } from './api/help-bank';
import type { Offer } from './api/types';
import { useOfferCategories, useOffers } from './queries';

/** The Help Bank listings: filters, search, paging and showing interest. */
export function useHelpBank() {
  const { user, loading: authLoading } = useAuth();
  // Filters come from the categories people have actually offered.
  const [category, setCategory] = useState('');
  const [query, setQuery] = useState('');
  const [search, setSearch] = useState('');
  // What is being worked on: 'more', or the id of an offer.
  const [busy, setBusy] = useState<string | null>(null);
  const [interestFor, setInterestFor] = useState<Offer | null>(null);

  useEffect(() => {
    const timer = setTimeout(() => setSearch(query), 300);
    return () => clearTimeout(timer);
  }, [query]);

  const list = useOffers(category, search, user?.id, !authLoading);
  // Offers can shift between pages, so a later page can repeat one.
  const offers =
    list.items &&
    list.items.filter(
      (item, index, all) => all.findIndex((entry) => entry.id === item.id) === index,
    );
  // Filters are optional: without categories, there's just "All".
  const categories = useOfferCategories();

  async function loadMore() {
    if (busy) return;
    setBusy('more');
    const failed = await list.loadMore('More offers could not be loaded.');
    if (failed) toast.error(failed);
    setBusy(null);
  }

  function update(id: string, result: { interested: boolean; interestCount: number }) {
    list.setItems((current) =>
      current.map((offer) => (offer.id === id ? { ...offer, ...result } : offer)),
    );
  }

  async function confirmInterest(note: string) {
    if (!interestFor || busy) return;
    setBusy(interestFor.id);
    try {
      update(interestFor.id, await showInterest(interestFor.id, note));
      toast.success(`${interestFor.sharedBy ?? 'They'} will be in touch.`);
      setInterestFor(null);
    } catch (failure) {
      toast.error(errorMessage(failure, 'Could not register your interest.'));
    } finally {
      setBusy(null);
    }
  }

  async function withdraw(offer: Offer) {
    if (busy) return;
    setBusy(offer.id);
    try {
      update(offer.id, await withdrawInterest(offer.id));
      toast.success('Your interest was withdrawn.');
    } catch (failure) {
      toast.error(errorMessage(failure, 'Could not withdraw your interest.'));
    } finally {
      setBusy(null);
    }
  }

  return {
    user,
    category,
    setCategory,
    query,
    setQuery,
    search,
    categories,
    offers,
    error: list.error,
    reload: list.reload,
    hasMore: list.hasMore,
    busy,
    interestFor,
    setInterestFor,
    loadMore,
    confirmInterest,
    withdraw,
  };
}

export type HelpBankState = ReturnType<typeof useHelpBank>;
