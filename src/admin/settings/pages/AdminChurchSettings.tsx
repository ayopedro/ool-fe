import { Loading } from '../../../common/components/Loading';
import { useAuth } from '../../../common/auth/useAuth';
import { hasAdminScope } from '../../../common/auth/permissions';
import { AdminPageHeader } from '../../layouts/AdminPageHeader';
import { useChurchSettingsForm } from '../useChurchSettingsForm';
import { BannerSettings } from '../components/BannerSettings';
import { OfferingTypes } from '../components/OfferingTypes';
import { GivingAccounts } from '../components/GivingAccounts';
import { PhoneSettings } from '../components/PhoneSettings';
import { ChurchProfileSettings } from '../components/ChurchProfileSettings';
import './AdminChurchSettings.css';
import { ErrorState } from '../../../common/components/StateMessage';

/** Church profile, banner, giving accounts and phone numbers, all in one place. */
export function AdminChurchSettings() {
  const { user, loading } = useAuth();
  const allowed = hasAdminScope(user, 'settings:manage');
  const { form, error, reload, saving, set, setItem, moveItem, save } =
    useChurchSettingsForm(allowed);
  const lists = { set, setItem, moveItem };

  return (
    <div className="admin-page admin-page-narrow church-settings">
      <AdminPageHeader
        eyebrow="Administration"
        title="Church settings"
        description="The church’s address and service times, a message across the website and portal, offering types, bank details and phone numbers."
      />
      {loading ? (
        <Loading>Checking your access…</Loading>
      ) : !allowed ? (
        <p className="newsletter-feedback">The “Manage church settings” permission is required.</p>
      ) : error ? (
        <ErrorState size="inline" onRetry={reload}>
          {error}
        </ErrorState>
      ) : !form ? (
        <Loading>Loading settings…</Loading>
      ) : (
        <>
          <ChurchProfileSettings />
          <BannerSettings form={form} set={set} />
          <OfferingTypes reasons={form.givingReasons ?? []} {...lists} />
          <GivingAccounts accounts={form.givingAccounts} {...lists} />
          <PhoneSettings form={form} set={set} />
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
