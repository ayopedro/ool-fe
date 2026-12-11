import { useState } from 'react';
import { toast } from 'sonner';
import { useLoad } from '../../common/hooks/useLoad';
import { errorMessage } from '../../common/lib/errors';
import { getChurchSettingsAdmin, saveChurchSettings } from '../../common/settings/church';
import type { ChurchSettings, GivingAccount, GivingReason } from '../../common/settings/church';

type Lists = { givingAccounts: GivingAccount; givingReasons: GivingReason };

/** The church settings form: what's saved, the unsaved draft over it, and saving. */
export function useChurchSettingsForm(enabled: boolean) {
  const {
    data: saved,
    setData: setSaved,
    error,
    reload,
  } = useLoad(
    ['church-settings', 'admin'],
    getChurchSettingsAdmin,
    'Settings could not be loaded.',
    { enabled },
  );
  // Unsaved changes; until there are any, the form shows what's saved.
  const [draft, setDraft] = useState<ChurchSettings | null>(null);
  const form = draft ?? saved;
  const setForm = (update: (current: ChurchSettings) => ChurchSettings) =>
    setDraft((current) => {
      const base = current ?? saved;
      return base && update(base);
    });
  const [saving, setSaving] = useState(false);

  const set = <K extends keyof ChurchSettings>(key: K, value: ChurchSettings[K]) =>
    setForm((current) => ({ ...current, [key]: value }));
  const setItem = <K extends keyof Lists>(key: K, index: number, patch: Partial<Lists[K]>) =>
    setForm((current) => ({
      ...current,
      [key]: (current[key] ?? []).map((item, i) => (i === index ? { ...item, ...patch } : item)),
    }));
  const moveItem = (key: keyof Lists, index: number, by: number) =>
    setForm((current) => {
      const list = [...(current[key] ?? [])];
      const [item] = list.splice(index, 1);
      list.splice(index + by, 0, item);
      return { ...current, [key]: list };
    });

  async function save() {
    if (!form || saving) return;
    const reasons = form.givingReasons ?? [];
    if (form.bannerEnabled && !form.bannerMessage?.trim()) {
      toast.error('Write the banner message, or turn the banner off.');
      return;
    }
    if (
      form.givingAccounts.some((account) => !account.label.trim() || !account.accountName.trim())
    ) {
      toast.error('Give every account a name and an account holder.');
      return;
    }
    if (reasons.some((reason) => !reason.label.trim())) {
      toast.error('Give every offering type a name.');
      return;
    }
    if (reasons.some((reason) => reason.url && !/^https:\/\/\S+$/.test(reason.url))) {
      toast.error('Online payment links must be full https:// links.');
      return;
    }
    setSaving(true);
    try {
      const { bannerUpdatedAt: _ignored, ...rest } = form;
      void _ignored;
      setSaved(await saveChurchSettings(rest));
      setDraft(null);
      toast.success('Church settings saved.');
    } catch (failure) {
      toast.error(errorMessage(failure, 'Settings could not be saved.'));
    } finally {
      setSaving(false);
    }
  }

  return { form, error, reload, saving, set, setItem, moveItem, save };
}

export type ChurchSettingsForm = ReturnType<typeof useChurchSettingsForm>;
