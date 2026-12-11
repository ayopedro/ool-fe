import { useCallback, useEffect, useState } from 'react';
import { type CampaignRecord, readCampaigns, removeCampaign, saveCampaign } from './campaigns';
import { messageFor } from '../../common/newsletter/messages';

const unreadable = (failure: unknown) =>
  `Cannot read saved campaigns: ${messageFor(failure)} Check delivery before sending.`;

/**
 * The campaigns this browser is tracking for one admin, kept in local storage
 * and in step with other tabs.
 */
export function useSavedCampaigns(userId: string) {
  const [saved, setSaved] = useState<{ records: CampaignRecord[]; error: string | null }>(() => {
    try {
      return { records: readCampaigns(userId), error: null };
    } catch (failure) {
      return { records: [], error: unreadable(failure) };
    }
  });

  const update = useCallback(
    (record: CampaignRecord) => {
      saveCampaign(userId, record);
      setSaved((current) => ({
        ...current,
        records: [...current.records.filter((item) => item.requestId !== record.requestId), record],
      }));
    },
    [userId],
  );

  const forget = useCallback(
    (requestId: string) => {
      removeCampaign(userId, requestId);
      setSaved((current) => ({
        ...current,
        records: current.records.filter((item) => item.requestId !== requestId),
      }));
    },
    [userId],
  );

  useEffect(() => {
    function sync(event: StorageEvent) {
      if (event.storageArea !== localStorage) return;
      try {
        setSaved({ records: readCampaigns(userId), error: null });
      } catch (failure) {
        setSaved((current) => ({ ...current, error: unreadable(failure) }));
      }
    }
    window.addEventListener('storage', sync);
    return () => window.removeEventListener('storage', sync);
  }, [userId]);

  return { records: saved.records, error: saved.error, update, forget };
}
