import { Link } from 'react-router-dom';
import { usePortalPath } from '../../hooks/usePortalPath';
import { Loading } from '../../components/Loading';
import { FormShell } from '../components/FormShell';
import { OfferTypePicker } from '../components/OfferTypePicker';
import { OfferDetailsFields } from '../components/OfferDetailsFields';
import { OfferPhotos } from '../components/OfferPhotos';
import { OfferContactFields } from '../components/OfferContactFields';
import { useOfferForm } from '../useOfferForm';
import './HelpBank.css';

export function HelpBankOfferForm() {
  const hb = usePortalPath();
  const form = useOfferForm();
  const { editId, values, set, error, busy, uploading } = form;

  return (
    <FormShell
      title={editId ? 'Edit your offer' : 'Share an offer'}
      intro="Every offer is checked by the Help Bank team before it appears. You&rsquo;ll be told if anything needs changing."
    >
      {form.loading ? (
        <Loading>Loading your offer…</Loading>
      ) : (
        <form
          className="help-form"
          onSubmit={(event) => {
            void form.submit(event);
          }}
          noValidate
        >
          <OfferTypePicker value={values.type} onChange={(type) => set('type', type)} />
          <OfferDetailsFields form={form} />
          <OfferContactFields values={values} set={set} />
          <OfferPhotos
            photos={values.photos}
            uploading={uploading}
            onAdd={(files) => {
              void form.addPhotos(files);
            }}
            onRemove={(photo) =>
              set(
                'photos',
                values.photos.filter((item) => item !== photo),
              )
            }
          />
          {error && (
            <p className="error" role="alert">
              {error}
            </p>
          )}
          <div className="help-form-actions">
            <button className="btn" type="submit" disabled={busy || uploading}>
              {busy ? 'Sending…' : editId ? 'Send changes for review' : 'Send for review'}
            </button>
            <Link className="btn btn-ghost" to={hb(editId ? '/help-bank/activity' : '/help-bank')}>
              Cancel
            </Link>
          </div>
        </form>
      )}
    </FormShell>
  );
}
