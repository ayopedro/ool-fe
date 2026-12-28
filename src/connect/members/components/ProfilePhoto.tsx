import { useRef, useState } from 'react';
import { toast } from 'sonner';
import { Camera, Trash2 } from 'lucide-react';
import { useAuth } from '../../../common/auth/useAuth';
import { useConfirmation } from '../../../common/components/useConfirmation';
import { Avatar } from '../../components/Avatar';
import { errorMessage } from '../../../common/lib/errors';
import './ProfilePhoto.css';

const TYPES = ['image/jpeg', 'image/png', 'image/webp'];

/**
 * The signed-in member's photo: add, change or remove it. Other members see it. `bare` leaves out
 * the heading and explanation, for when the page around it already asks the question.
 */
export function ProfilePhoto({ bare = false }: { bare?: boolean }) {
  const { user, request, updateProfile } = useAuth();
  const confirm = useConfirmation();
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const profile = user?.profile;
  if (!profile) return null;
  const name = `${profile.firstName} ${profile.lastName}`;

  async function upload(file: File | undefined) {
    if (!file || busy) return;
    if (!TYPES.includes(file.type)) {
      toast.error('Choose a JPEG, PNG or WebP photo.');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.error('Choose a photo under 5 MB.');
      return;
    }
    setBusy(true);
    try {
      const form = new FormData();
      form.append('file', file);
      const result = await request<{ photoUrl: string }>('members/me/photo', 'POST', form);
      updateProfile({ photoUrl: result.photoUrl });
      toast.success('Profile photo saved.');
    } catch (failure) {
      toast.error(errorMessage(failure, 'Your photo could not be saved.'));
    } finally {
      setBusy(false);
      if (input.current) input.current.value = '';
    }
  }

  async function remove() {
    if (
      busy ||
      !(await confirm({
        message: 'Remove your profile photo? Members will see your initials instead.',
        confirmLabel: 'Remove photo',
      }))
    )
      return;
    setBusy(true);
    try {
      await request('members/me/photo', 'DELETE');
      updateProfile({ photoUrl: null });
      toast.success('Profile photo removed.');
    } catch (failure) {
      toast.error(errorMessage(failure, 'Your photo could not be removed.'));
    } finally {
      setBusy(false);
    }
  }

  return (
    <section
      className="profile-photo"
      {...(bare ? { 'aria-label': 'Profile photo' } : { 'aria-labelledby': 'profile-photo-title' })}
    >
      <Avatar className="profile-photo-avatar" name={name} photoUrl={profile.photoUrl} />
      <div>
        {!bare && (
          <>
            <h2 id="profile-photo-title">Profile photo</h2>
            <p>
              Members see it next to your posts, comments and in People. A clear photo of your face
              helps people recognise you.
            </p>
          </>
        )}
        <div className="profile-photo-actions">
          <label className={`btn btn-small${busy ? ' is-disabled' : ''}`}>
            <Camera size={16} aria-hidden="true" />
            {busy ? 'Saving…' : profile.photoUrl ? 'Change photo' : 'Add a photo'}
            <input
              ref={input}
              className="sr-only"
              type="file"
              accept={TYPES.join(',')}
              disabled={busy}
              onChange={(event) => {
                void upload(event.target.files?.[0]);
              }}
            />
          </label>
          {profile.photoUrl && (
            <button
              className="btn btn-small btn-ghost"
              type="button"
              disabled={busy}
              onClick={() => {
                void remove();
              }}
            >
              <Trash2 size={16} aria-hidden="true" />
              Remove
            </button>
          )}
        </div>
      </div>
    </section>
  );
}
