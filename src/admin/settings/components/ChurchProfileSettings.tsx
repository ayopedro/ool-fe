import { Church, Plus } from 'lucide-react';
import { useFieldArray } from 'react-hook-form';
import { Loading } from '../../../common/components/Loading';
import { blankService } from '../churchProfileForm';
import { useChurchProfileForm } from '../useChurchProfileForm';
import { ProfileField } from './ProfileField';
import { ServiceTimeFields } from './ServiceTimeFields';
import { SettingsCard } from './SettingsCard';

/** The church's name, address, contacts and service times, for the website, the app and emails. */
export function ChurchProfileSettings() {
  const { form, loaded, formError, submit } = useChurchProfileForm(true);
  const services = useFieldArray({ control: form.control, name: 'services' });
  const saving = form.formState.isSubmitting;

  return (
    <SettingsCard
      id="church-profile"
      icon={Church}
      title="Church profile"
      description="Where and when the church meets. The website, the app and every email use these details."
    >
      {loaded.error ? (
        <p role="alert">
          {loaded.error}{' '}
          <button type="button" onClick={loaded.reload}>
            Try again
          </button>
        </p>
      ) : !loaded.data ? (
        <Loading>Loading the church profile…</Loading>
      ) : (
        <form
          className="church-profile-form"
          noValidate
          onSubmit={(event) => {
            void submit(event);
          }}
        >
          <div className="church-settings-row">
            <ProfileField form={form} name="name" label="Church name" placeholder="Oasis of Life" />
            <ProfileField
              form={form}
              name="formalName"
              label="Full name"
              placeholder="RCCG Oasis of Life"
              hint="Used at the foot of emails."
            />
          </div>
          <ProfileField
            form={form}
            name="venueName"
            label="Building"
            placeholder="Oasis of Life Centre"
            hint="Optional. Emails say “At [building], [street]”."
          />
          <div className="church-settings-row is-three">
            <ProfileField form={form} name="streetAddress" label="Street address" />
            <ProfileField form={form} name="town" label="Town" />
            <ProfileField form={form} name="postcode" label="Postcode" />
          </div>
          <div className="church-settings-row is-three">
            <ProfileField form={form} name="email" type="email" label="Email" />
            <ProfileField
              form={form}
              name="mapUrl"
              type="url"
              label="Map link"
              hint="Optional. Left empty, one is made from the address."
            />
            <ProfileField
              form={form}
              name="foundedYear"
              inputMode="numeric"
              label="Year founded"
              placeholder="2006"
            />
          </div>
          <p className="church-settings-hint">
            The phone number is the main church number under Phone numbers below.
          </p>
          <h3 className="church-profile-subhead">Service times</h3>
          {services.fields.map((field, index) => (
            <ServiceTimeFields
              key={field.id}
              form={form}
              index={index}
              count={services.fields.length}
              onMove={(by) => services.move(index, index + by)}
              onRemove={() => services.remove(index)}
            />
          ))}
          <button
            className="btn btn-ghost church-profile-add"
            type="button"
            onClick={() => services.append(blankService)}
            disabled={services.fields.length >= 12}
          >
            <Plus size={16} aria-hidden="true" /> Add a service
          </button>
          {formError && (
            <p className="error" role="alert">
              {formError}
            </p>
          )}
          <div className="church-profile-save">
            <button className="btn" type="submit" disabled={saving || !form.formState.isDirty}>
              {saving ? 'Saving…' : 'Save church profile'}
            </button>
          </div>
        </form>
      )}
    </SettingsCard>
  );
}
