import { useEffect, useState } from 'react';
import { Loading } from '../components/Loading';
import { toast } from 'sonner';
import {
  ArrowDown,
  ArrowUp,
  CreditCard,
  Info,
  Landmark,
  Megaphone,
  PartyPopper,
  Phone,
  Plus,
  Trash2,
} from 'lucide-react';
import { useAuth } from '../auth/useAuth';
import { hasAdminScope } from '../auth/permissions';
import { AdminPageHeader } from '../components/AdminPageHeader';
import { getChurchSettingsAdmin, saveChurchSettings } from '../settings/church';
import type { BannerTone, ChurchSettings, GivingAccount, GivingReason } from '../settings/church';
import '../components/SiteBanner.css';
import './AdminChurchSettings.css';

const suggestedReasons = [
  'Tithe',
  'Sunday offering',
  'Thanksgiving offering',
  'First fruits',
  'Seed offering',
  'Building fund',
  'Missions offering',
  'Welfare',
  'Special offering',
];
const emptyAccount = (): GivingAccount => ({
  label: 'Church account',
  accountName: 'RCCG Oasis of Life',
  bank: 'Barclays',
  sortCode: null,
  accountNumber: null,
  reference: null,
  note: null,
});
const tones: { value: BannerTone; label: string; icon: typeof Info }[] = [
  { value: 'info', label: 'Information', icon: Info },
  { value: 'celebration', label: 'Celebration', icon: PartyPopper },
  { value: 'urgent', label: 'Important', icon: Megaphone },
];

/** Banner, giving accounts and the prayer line, all in one place. */
export function AdminChurchSettings() {
  const { user, loading } = useAuth();
  const allowed = hasAdminScope(user, 'settings:manage');
  const [form, setForm] = useState<ChurchSettings | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!allowed) return;
    let active = true;
    getChurchSettingsAdmin()
      .then((value) => {
        if (active) {
          setForm(value);
          setError(null);
        }
      })
      .catch((failure: unknown) => {
        if (active)
          setError(failure instanceof Error ? failure.message : 'Settings could not be loaded.');
      });
    return () => {
      active = false;
    };
  }, [allowed, attempt]);

  const set = <K extends keyof ChurchSettings>(key: K, value: ChurchSettings[K]) =>
    setForm((current) => current && { ...current, [key]: value });
  const setAccount = (index: number, patch: Partial<GivingAccount>) =>
    setForm(
      (current) =>
        current && {
          ...current,
          givingAccounts: current.givingAccounts.map((account, i) =>
            i === index ? { ...account, ...patch } : account,
          ),
        },
    );
  const moveAccount = (index: number, by: number) =>
    setForm((current) => {
      if (!current) return current;
      const accounts = [...current.givingAccounts];
      const [item] = accounts.splice(index, 1);
      accounts.splice(index + by, 0, item);
      return { ...current, givingAccounts: accounts };
    });
  const text = (value: string) => (value.trim() ? value : null);
  const reasons = form?.givingReasons ?? [];
  const setReason = (index: number, patch: Partial<GivingReason>) =>
    setForm(
      (current) =>
        current && {
          ...current,
          givingReasons: (current.givingReasons ?? []).map((reason, i) =>
            i === index ? { ...reason, ...patch } : reason,
          ),
        },
    );
  const moveReason = (index: number, by: number) =>
    setForm((current) => {
      if (!current) return current;
      const list = [...(current.givingReasons ?? [])];
      const [item] = list.splice(index, 1);
      list.splice(index + by, 0, item);
      return { ...current, givingReasons: list };
    });

  async function save() {
    if (!form || saving) return;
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
      setForm(await saveChurchSettings(rest));
      toast.success('Church settings saved.');
    } catch (failure) {
      toast.error(failure instanceof Error ? failure.message : 'Settings could not be saved.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="admin-page admin-page-narrow church-settings">
      <AdminPageHeader
        eyebrow="ADMINISTRATION"
        title="Church settings"
        description="Show a message across the website and portal, and manage offering types, bank details and phone numbers."
      />
      {loading ? (
        <Loading>Checking your access…</Loading>
      ) : !allowed ? (
        <p className="newsletter-feedback">The “Manage church settings” permission is required.</p>
      ) : error ? (
        <p role="alert">
          {error}{' '}
          <button
            type="button"
            onClick={() => {
              setError(null);
              setAttempt((n) => n + 1);
            }}
          >
            Try again
          </button>
        </p>
      ) : !form ? (
        <Loading>Loading settings…</Loading>
      ) : (
        <>
          <section className="church-settings-card" aria-labelledby="banner-settings">
            <header>
              <span aria-hidden="true">
                <Megaphone size={18} />
              </span>
              <div>
                <h2 id="banner-settings">Notification banner</h2>
                <p>A short message at the top of every page, such as a change of service time.</p>
              </div>
              <label className="admin-switch">
                <input
                  type="checkbox"
                  checked={form.bannerEnabled}
                  onChange={(event) => set('bannerEnabled', event.target.checked)}
                />{' '}
                {form.bannerEnabled ? 'Showing' : 'Off'}
              </label>
            </header>
            <label>
              Message
              <textarea
                rows={2}
                maxLength={280}
                value={form.bannerMessage ?? ''}
                onChange={(event) => set('bannerMessage', event.target.value)}
                placeholder="e.g. This Sunday we have one combined service at 10am."
              />
              <span className="church-settings-hint">{(form.bannerMessage ?? '').length}/280</span>
            </label>
            <fieldset className="church-settings-tones">
              <legend>Style</legend>
              {tones.map(({ value, label, icon: Icon }) => (
                <label
                  key={value}
                  className={form.bannerTone === value ? 'is-selected' : undefined}
                >
                  <input
                    type="radio"
                    name="tone"
                    checked={form.bannerTone === value}
                    onChange={() => set('bannerTone', value)}
                  />
                  <Icon size={16} aria-hidden="true" />
                  {label}
                </label>
              ))}
            </fieldset>
            <fieldset className="church-settings-tones">
              <legend>Who sees it</legend>
              <label className={form.bannerAudience === 'everyone' ? 'is-selected' : undefined}>
                <input
                  type="radio"
                  name="audience"
                  checked={form.bannerAudience === 'everyone'}
                  onChange={() => set('bannerAudience', 'everyone')}
                />
                Everyone
              </label>
              <label className={form.bannerAudience === 'members' ? 'is-selected' : undefined}>
                <input
                  type="radio"
                  name="audience"
                  checked={form.bannerAudience === 'members'}
                  onChange={() => set('bannerAudience', 'members')}
                />
                Signed-in members
              </label>
            </fieldset>
            <div className="church-settings-row">
              <label>
                Link <span className="church-settings-hint">Optional</span>
                <input
                  value={form.bannerLinkUrl ?? ''}
                  onChange={(event) => set('bannerLinkUrl', text(event.target.value))}
                  placeholder="/events or https://…"
                  maxLength={500}
                />
              </label>
              <label>
                Link text
                <input
                  value={form.bannerLinkLabel ?? ''}
                  onChange={(event) => set('bannerLinkLabel', text(event.target.value))}
                  placeholder="Find out more"
                  maxLength={40}
                  disabled={!form.bannerLinkUrl}
                />
              </label>
            </div>
            {form.bannerMessage?.trim() && (
              <div className="church-settings-preview">
                <p className="church-settings-hint">Preview</p>
                <div className={`site-banner is-${form.bannerTone}`}>
                  <span className="site-banner-icon" aria-hidden="true">
                    {(() => {
                      const Icon =
                        tones.find((tone) => tone.value === form.bannerTone)?.icon ?? Info;
                      return <Icon size={18} />;
                    })()}
                  </span>
                  <p>{form.bannerMessage}</p>
                  {form.bannerLinkUrl && (
                    <span className="site-banner-link">
                      {form.bannerLinkLabel || 'Find out more'}
                    </span>
                  )}
                </div>
              </div>
            )}
          </section>

          <section className="church-settings-card" aria-labelledby="giving-reasons-settings">
            <header>
              <span aria-hidden="true">
                <CreditCard size={18} />
              </span>
              <div>
                <h2 id="giving-reasons-settings">Offering types</h2>
                <p>
                  Create the offerings people can give to: tithe, Sunday offering, thanksgiving and
                  any others. They choose one on the Give page. Each can have an online payment link
                  (for example a Barclaycard “Pay by Link” where the giver chooses the amount) and a
                  reference for bank transfers.
                </p>
              </div>
            </header>
            <div
              className="church-settings-suggestions"
              role="group"
              aria-label="Add a common offering type"
            >
              {suggestedReasons
                .filter(
                  (label) =>
                    !reasons.some((reason) => reason.label.toLowerCase() === label.toLowerCase()),
                )
                .map((label) => (
                  <button
                    key={label}
                    type="button"
                    onClick={() =>
                      set('givingReasons', [
                        ...reasons,
                        {
                          label,
                          description: null,
                          url: null,
                          reference: label
                            .toUpperCase()
                            .replace(/[^A-Z0-9]+/g, ' ')
                            .trim()
                            .slice(0, 18),
                        },
                      ])
                    }
                  >
                    <Plus size={14} aria-hidden="true" />
                    {label}
                  </button>
                ))}
            </div>
            {reasons.length === 0 && (
              <p className="church-settings-hint">
                No offering types yet. Add the common ones above, or create your own below.
              </p>
            )}
            {reasons.map((reason, index) => (
              <fieldset className="church-settings-account" key={index}>
                <legend>{reason.label || `Offering type ${index + 1}`}</legend>
                <div className="church-settings-account-tools">
                  <button
                    type="button"
                    aria-label="Move up"
                    disabled={index === 0}
                    onClick={() => moveReason(index, -1)}
                  >
                    <ArrowUp size={15} aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    aria-label="Move down"
                    disabled={index === reasons.length - 1}
                    onClick={() => moveReason(index, 1)}
                  >
                    <ArrowDown size={15} aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    aria-label={`Remove ${reason.label || 'this reason'}`}
                    className="is-danger"
                    onClick={() =>
                      set(
                        'givingReasons',
                        reasons.filter((_, i) => i !== index),
                      )
                    }
                  >
                    <Trash2 size={15} aria-hidden="true" />
                  </button>
                </div>
                <div className="church-settings-row">
                  <label>
                    Name
                    <input
                      value={reason.label}
                      onChange={(event) => setReason(index, { label: event.target.value })}
                      placeholder="Tithe"
                      maxLength={80}
                    />
                  </label>
                  <label>
                    Bank reference{' '}
                    <span className="church-settings-hint">Optional, up to 18 characters</span>
                    <input
                      value={reason.reference ?? ''}
                      onChange={(event) =>
                        setReason(index, {
                          reference: text(event.target.value.toUpperCase()),
                        })
                      }
                      placeholder="TITHE"
                      maxLength={18}
                    />
                  </label>
                </div>
                <label>
                  Online payment link <span className="church-settings-hint">Optional</span>
                  <input
                    type="url"
                    value={reason.url ?? ''}
                    onChange={(event) => setReason(index, { url: text(event.target.value.trim()) })}
                    placeholder="https://…"
                    maxLength={500}
                  />
                </label>
                <label>
                  Short description <span className="church-settings-hint">Optional</span>
                  <input
                    value={reason.description ?? ''}
                    onChange={(event) =>
                      setReason(index, {
                        description: text(event.target.value),
                      })
                    }
                    placeholder="e.g. A tenth of your income, given to God"
                    maxLength={160}
                  />
                </label>
              </fieldset>
            ))}
            {reasons.length < 16 && (
              <button
                className="admin-outline-button"
                type="button"
                onClick={() =>
                  set('givingReasons', [
                    ...reasons,
                    {
                      label: '',
                      description: null,
                      url: null,
                      reference: null,
                    },
                  ])
                }
              >
                <Plus size={16} aria-hidden="true" />
                Create an offering type
              </button>
            )}
          </section>

          <section className="church-settings-card" aria-labelledby="giving-settings">
            <header>
              <span aria-hidden="true">
                <Landmark size={18} />
              </span>
              <div>
                <h2 id="giving-settings">Bank account</h2>
                <p>
                  The church’s Barclays details for bank transfers. The first account is shown with
                  each offering type and its reference; add more only if a fund has its own account.
                </p>
              </div>
            </header>
            {form.givingAccounts.length === 0 && (
              <p className="church-settings-hint">
                No accounts yet. The Give page asks people to contact the church instead.
              </p>
            )}
            {form.givingAccounts.map((account, index) => (
              <fieldset className="church-settings-account" key={index}>
                <legend>{account.label || `Account ${index + 1}`}</legend>
                <div className="church-settings-account-tools">
                  <button
                    type="button"
                    aria-label="Move up"
                    disabled={index === 0}
                    onClick={() => moveAccount(index, -1)}
                  >
                    <ArrowUp size={15} aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    aria-label="Move down"
                    disabled={index === form.givingAccounts.length - 1}
                    onClick={() => moveAccount(index, 1)}
                  >
                    <ArrowDown size={15} aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    aria-label={`Remove ${account.label || 'this account'}`}
                    className="is-danger"
                    onClick={() =>
                      set(
                        'givingAccounts',
                        form.givingAccounts.filter((_, i) => i !== index),
                      )
                    }
                  >
                    <Trash2 size={15} aria-hidden="true" />
                  </button>
                </div>
                <div className="church-settings-row">
                  <label>
                    Purpose
                    <input
                      value={account.label}
                      onChange={(event) => setAccount(index, { label: event.target.value })}
                      placeholder="Tithes and offerings"
                      maxLength={80}
                      required
                    />
                  </label>
                  <label>
                    Account name
                    <input
                      value={account.accountName}
                      onChange={(event) => setAccount(index, { accountName: event.target.value })}
                      maxLength={120}
                      required
                    />
                  </label>
                </div>
                <div className="church-settings-row is-three">
                  <label>
                    Bank
                    <input
                      value={account.bank ?? ''}
                      onChange={(event) => setAccount(index, { bank: text(event.target.value) })}
                      maxLength={80}
                    />
                  </label>
                  <label>
                    Sort code
                    <input
                      value={account.sortCode ?? ''}
                      onChange={(event) =>
                        setAccount(index, {
                          sortCode: text(event.target.value),
                        })
                      }
                      placeholder="12-34-56"
                      maxLength={20}
                      inputMode="numeric"
                    />
                  </label>
                  <label>
                    Account number
                    <input
                      value={account.accountNumber ?? ''}
                      onChange={(event) =>
                        setAccount(index, {
                          accountNumber: text(event.target.value),
                        })
                      }
                      maxLength={34}
                      inputMode="numeric"
                    />
                  </label>
                </div>
                <div className="church-settings-row">
                  <label>
                    Reference <span className="church-settings-hint">Optional</span>
                    <input
                      value={account.reference ?? ''}
                      onChange={(event) =>
                        setAccount(index, {
                          reference: text(event.target.value),
                        })
                      }
                      placeholder="TITHE + your name"
                      maxLength={60}
                    />
                  </label>
                  <label>
                    Note <span className="church-settings-hint">Optional</span>
                    <input
                      value={account.note ?? ''}
                      onChange={(event) => setAccount(index, { note: text(event.target.value) })}
                      placeholder="e.g. For the building fund"
                      maxLength={300}
                    />
                  </label>
                </div>
              </fieldset>
            ))}
            {form.givingAccounts.length < 12 && (
              <button
                className="admin-outline-button"
                type="button"
                onClick={() => set('givingAccounts', [...form.givingAccounts, emptyAccount()])}
              >
                <Plus size={16} aria-hidden="true" />
                Add an account
              </button>
            )}
          </section>

          <section className="church-settings-card" aria-labelledby="phone-settings">
            <header>
              <span aria-hidden="true">
                <Phone size={18} />
              </span>
              <div>
                <h2 id="phone-settings">Phone numbers</h2>
                <p>
                  Every “Call…” button on the website uses these. Leave one empty to use the
                  church’s main number.
                </p>
              </div>
            </header>
            <div className="church-settings-row is-three">
              <label>
                Main church number
                <input
                  type="tel"
                  value={form.churchPhone ?? ''}
                  onChange={(event) => set('churchPhone', text(event.target.value))}
                  placeholder="+44 23 8254 9777"
                  maxLength={30}
                />
                <span className="church-settings-hint">
                  Visit, events, groups, giving and the footer.
                </span>
              </label>
              <label>
                Pastoral care line
                <input
                  type="tel"
                  value={form.carePhone ?? ''}
                  onChange={(event) => set('carePhone', text(event.target.value))}
                  placeholder="Uses the main number"
                  maxLength={30}
                />
                <span className="church-settings-hint">Care, counselling and the Help Bank.</span>
              </label>
              <label>
                Prayer line
                <input
                  type="tel"
                  value={form.intercessorPhone ?? ''}
                  onChange={(event) => set('intercessorPhone', text(event.target.value))}
                  placeholder="Uses the main number"
                  maxLength={30}
                />
                <span className="church-settings-hint">For praying with an intercessor.</span>
              </label>
            </div>
          </section>

          <div className="church-settings-save">
            <button
              className="btn"
              type="button"
              disabled={saving}
              onClick={() => {
                void save();
              }}
            >
              {saving ? 'Saving…' : 'Save changes'}
            </button>
          </div>
        </>
      )}
    </div>
  );
}
