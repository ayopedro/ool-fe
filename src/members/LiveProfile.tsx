import { useEffect, useState } from 'react';
import { ProfilePhoto } from './ProfilePhoto';
import { ProfileCompletion } from './ProfileCompletion';
import { TriviaProfileSummary } from '../trivia/TriviaWidgets';
import { MyQuizzes } from '../quizzes/MyQuizzes';
import { Loading } from '../components/Loading';
import type { ReactNode } from 'react';
import { Ban, Bell, Cake, ChevronDown, KeyRound, Trash2, UserRound } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { toast } from 'sonner';
import { Link, useNavigate } from 'react-router-dom';
import { ApiError } from '../auth/api';
import { useAuth } from '../auth/useAuth';
import {
  firstNameField,
  lastNameField,
  optionalPhoneField,
  newPasswordField,
  PASSWORD_CHANGED_NOTICE,
  PASSWORD_HINT,
} from '../auth/formSchemas';
import { applyServerErrors, formErrorMessage, serverFieldMessage } from '../auth/formErrors';
import { FormError } from '../components/FormError';
import { NotificationPreferences } from '../notifications/NotificationPreferences';
import type { OwnMember } from './types';
import { BlockedPeople } from '../safety/Blocking';

const schema = z.object({
  firstName: firstNameField,
  lastName: lastNameField,
  phone: optionalPhoneField,
  gender: z.enum(['UNSPECIFIED', 'FEMALE', 'MALE']),
  dateOfBirth: z.string(),
  weddingDate: z.string(),
  celebrationsVisible: z.boolean(),
  emailVisible: z.boolean(),
  phoneVisible: z.boolean(),
});
type Form = z.infer<typeof schema>;

const empty: Form = {
  firstName: '',
  lastName: '',
  phone: '',
  gender: 'UNSPECIFIED',
  dateOfBirth: '',
  weddingDate: '',
  celebrationsVisible: false,
  emailVisible: true,
  phoneVisible: true,
};

function toForm(member: OwnMember): Form {
  return {
    firstName: member.firstName,
    lastName: member.lastName,
    phone: member.phone ?? '',
    gender: member.gender,
    dateOfBirth: member.dateOfBirth ?? '',
    weddingDate: member.weddingDate ?? '',
    celebrationsVisible: member.celebrationsVisible ?? false,
    emailVisible: member.emailVisible ?? true,
    phoneVisible: member.phoneVisible ?? true,
  };
}

export function LiveProfile() {
  const { user, loading, request } = useAuth();
  const {
    register,
    handleSubmit,
    reset,
    setError: setFieldError,
    formState: { errors },
  } = useForm<Form>({
    resolver: zodResolver(schema),
    defaultValues: empty,
  });
  const [fetching, setFetching] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [loadFailed, setLoadFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [lockedDates, setLockedDates] = useState({
    dateOfBirth: false,
    weddingDate: false,
  });
  // What's saved, for the completion card.
  const [savedMember, setSavedMember] = useState<OwnMember | null>(null);
  const userId = user?.id;

  useEffect(() => {
    if (loading) return;
    if (!userId) return;
    let active = true;
    request<OwnMember>('members/me', 'GET')
      .then((member) => {
        if (active) {
          setSavedMember(member);
          reset(toForm(member));
          setLockedDates({
            dateOfBirth: Boolean(member.dateOfBirth),
            weddingDate: Boolean(member.weddingDate),
          });
        }
      })
      .catch((failure: unknown) => {
        if (!active) return;
        if (failure instanceof ApiError && failure.status === 404) {
          reset(empty);
          setNotice('Add your name to create your profile.');
        } else {
          setLoadFailed(true);
          setError(failure instanceof Error ? failure.message : 'Could not load your profile.');
        }
      })
      .finally(() => {
        if (active) setFetching(false);
      });
    return () => {
      active = false;
    };
  }, [loading, userId, request, attempt, reset]);

  async function save(form: Form) {
    if (busy) return;
    setBusy(true);
    setError(null);
    setNotice(null);
    try {
      const saved = await request<OwnMember>('members/me', 'PATCH', {
        firstName: form.firstName.trim(),
        lastName: form.lastName.trim(),
        phone: form.phone.trim() || null,
        // Locked dates are left out: they can't change once set (an admin corrects them).
        gender: form.gender,
        dateOfBirth: lockedDates.dateOfBirth ? undefined : form.dateOfBirth || null,
        weddingDate: lockedDates.weddingDate ? undefined : form.weddingDate || null,
        celebrationsVisible: form.celebrationsVisible,
        emailVisible: form.emailVisible,
        phoneVisible: form.phoneVisible,
      });
      reset(toForm(saved));
      setSavedMember(saved);
      setLockedDates({
        dateOfBirth: Boolean(saved.dateOfBirth),
        weddingDate: Boolean(saved.weddingDate),
      });
      toast.success('Your profile was saved.');
    } catch (failure) {
      const fields: (keyof Form)[] = [
        'firstName',
        'lastName',
        'phone',
        'gender',
        'dateOfBirth',
        'weddingDate',
        'celebrationsVisible',
        'emailVisible',
        'phoneVisible',
      ];
      applyServerErrors(failure, fields, setFieldError);
      toast.error(formErrorMessage(failure, 'Could not save your profile.', fields));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="profile-setup">
      <Link to="/portal" className="link">
        ← Back to the community
      </Link>
      <h1>Profile & settings</h1>
      <p>Manage your account details, privacy and the special days you share.</p>
      {user?.profile && <ProfilePhoto />}
      {user?.profile && savedMember && <ProfileCompletion details={savedMember} onProfilePage />}
      {user?.profile && <TriviaProfileSummary />}
      {user?.profile && <MyQuizzes />}
      {loading ? (
        <Loading>Loading your profile…</Loading>
      ) : !user ? null : fetching ? (
        <Loading>Loading your profile…</Loading>
      ) : (
        <>
          {error && (
            <p className="profile-notice" role="alert">
              {error}
              {loadFailed && (
                <>
                  {' '}
                  <button
                    className="btn btn-small"
                    type="button"
                    onClick={() => {
                      setError(null);
                      setLoadFailed(false);
                      setFetching(true);
                      setAttempt((value) => value + 1);
                    }}
                  >
                    Try again
                  </button>
                </>
              )}
            </p>
          )}
          {notice && (
            <p className="profile-notice" role="status">
              {notice}
            </p>
          )}
          {!loadFailed && (
            <form className="profile-sections" onSubmit={handleSubmit(save)} noValidate>
              <ProfileSection
                icon={UserRound}
                title="Personal details"
                summary="Your name, phone number and gender"
                defaultOpen
              >
                <p>
                  Members can see your name and gender in the directory. You choose whether they
                  also see your email and phone number.
                </p>
                <div className="profile-fields">
                  <label>
                    First name
                    <input
                      {...register('firstName')}
                      aria-invalid={Boolean(errors.firstName)}
                      aria-describedby={errors.firstName ? 'profile-first-name-error' : undefined}
                      maxLength={100}
                      required
                      autoComplete="given-name"
                    />
                    <FormError id="profile-first-name-error" message={errors.firstName?.message} />
                  </label>
                  <label>
                    Last name
                    <input
                      {...register('lastName')}
                      aria-invalid={Boolean(errors.lastName)}
                      aria-describedby={errors.lastName ? 'profile-last-name-error' : undefined}
                      maxLength={100}
                      required
                      autoComplete="family-name"
                    />
                    <FormError id="profile-last-name-error" message={errors.lastName?.message} />
                  </label>
                  <label>
                    Email address
                    <input value={user.email} readOnly />
                  </label>
                  <label>
                    Phone number <span>(optional)</span>
                    <input
                      {...register('phone')}
                      aria-invalid={Boolean(errors.phone)}
                      aria-describedby={
                        errors.phone
                          ? 'profile-phone-hint profile-phone-error'
                          : 'profile-phone-hint'
                      }
                      type="tel"
                      inputMode="tel"
                      maxLength={40}
                      autoComplete="tel"
                    />
                    <span id="profile-phone-hint">
                      Use a UK number or include the international country code.
                    </span>
                    <FormError id="profile-phone-error" message={errors.phone?.message} />
                  </label>
                  <label>
                    Gender
                    <select
                      {...register('gender')}
                      aria-invalid={Boolean(errors.gender)}
                      aria-describedby={errors.gender ? 'profile-gender-error' : undefined}
                    >
                      <option value="UNSPECIFIED">Not specified</option>
                      <option value="FEMALE">Female</option>
                      <option value="MALE">Male</option>
                    </select>
                    <FormError id="profile-gender-error" message={errors.gender?.message} />
                  </label>
                </div>
                <label className="profile-option">
                  <span>
                    <strong>Show my email address to members</strong>
                    <small>When off, only you and church admins can see it.</small>
                  </span>
                  <input {...register('emailVisible')} type="checkbox" />
                </label>
                <label className="profile-option">
                  <span>
                    <strong>Show my phone number to members</strong>
                    <small>When off, only you and church admins can see it.</small>
                  </span>
                  <input {...register('phoneVisible')} type="checkbox" />
                </label>
                <button className="btn btn-small" type="submit" disabled={busy}>
                  {busy ? 'Saving…' : 'Save details'}
                </button>
              </ProfileSection>
              <ProfileSection
                icon={Cake}
                title="Special days & privacy"
                summary="Birthday, wedding anniversary and what you share"
              >
                <div className="profile-fields">
                  <label>
                    Date of birth <span>(optional)</span>
                    <input
                      {...register('dateOfBirth', {
                        disabled: lockedDates.dateOfBirth,
                      })}
                      title={
                        lockedDates.dateOfBirth ? 'Set. Contact an admin to correct it.' : undefined
                      }
                      aria-invalid={Boolean(errors.dateOfBirth)}
                      aria-describedby={errors.dateOfBirth ? 'profile-birth-error' : undefined}
                      type="date"
                    />
                    <FormError id="profile-birth-error" message={errors.dateOfBirth?.message} />
                  </label>
                  <label>
                    Wedding date <span>(optional)</span>
                    <input
                      {...register('weddingDate', {
                        disabled: lockedDates.weddingDate,
                      })}
                      title={
                        lockedDates.weddingDate ? 'Set. Contact an admin to correct it.' : undefined
                      }
                      aria-invalid={Boolean(errors.weddingDate)}
                      aria-describedby={errors.weddingDate ? 'profile-wedding-error' : undefined}
                      type="date"
                    />
                    <FormError id="profile-wedding-error" message={errors.weddingDate?.message} />
                  </label>
                </div>
                <p className="profile-hint">
                  Please check these dates before saving. Once set, contact an admin if you need a
                  correction.
                </p>
                <p className="profile-hint">
                  Your date of birth is private. The church uses it for birthday celebrations (if
                  you share them below) and anonymous age statistics, never to show your age to
                  other members.
                </p>
                <label className="profile-option">
                  <span>
                    <strong>Celebrate my special days with the community</strong>
                    <small>
                      Members will see your birthday and wedding anniversary on the feed. Only the
                      day and month are shown, never the year or your age.
                    </small>
                    <FormError
                      id="profile-celebrations-error"
                      message={errors.celebrationsVisible?.message}
                    />
                  </span>
                  <input
                    {...register('celebrationsVisible')}
                    aria-invalid={Boolean(errors.celebrationsVisible)}
                    aria-describedby={
                      errors.celebrationsVisible ? 'profile-celebrations-error' : undefined
                    }
                    type="checkbox"
                  />
                </label>
                <button className="btn btn-small" type="submit" disabled={busy}>
                  {busy ? 'Saving…' : 'Save'}
                </button>
              </ProfileSection>
            </form>
          )}
          <ProfileSection
            icon={KeyRound}
            title="Password & security"
            summary="Change your password"
          >
            <ChangePassword />
          </ProfileSection>
          <ProfileSection icon={Bell} title="Notifications" summary="Choose what you’re told about">
            <NotificationPreferences />
          </ProfileSection>
          <ProfileSection
            icon={Ban}
            title="Blocked people"
            summary="People whose posts you don’t see"
          >
            <BlockedPeople />
          </ProfileSection>
          <ProfileSection
            icon={Trash2}
            title="Delete account"
            summary="Permanently remove your account"
          >
            {user.isSuperAdmin ? (
              <p>The account owner cannot delete their account.</p>
            ) : (
              <DeleteAccount />
            )}
          </ProfileSection>
        </>
      )}
    </div>
  );
}

export function DeleteAccount() {
  const { request, clearSession } = useAuth();
  const navigate = useNavigate();
  const [password, setPassword] = useState('');
  const [typed, setTyped] = useState('');
  const [busy, setBusy] = useState(false);
  async function submit(event: React.FormEvent) {
    event.preventDefault();
    if (busy || typed.trim().toUpperCase() !== 'DELETE') return;
    setBusy(true);
    try {
      await request('members/me', 'DELETE', {
        password: password || undefined,
      });
      clearSession();
      navigate('/', { replace: true });
      toast.success('Your account has been deleted.');
    } catch (failure) {
      toast.error(failure instanceof Error ? failure.message : 'Could not delete your account.');
    } finally {
      setBusy(false);
    }
  }
  return (
    <form className="profile-fields" onSubmit={submit}>
      <p role="note">
        <strong>This is a destructive action and cannot be undone.</strong> Your account, personal
        details, memberships and notifications are permanently removed and you will be signed out
        everywhere. Anything you posted stays, shown as a deactivated account. Leaders and admins
        must hand over their role first.
      </p>
      <label>
        Password <span>(if you sign in with one)</span>
        <input
          type="password"
          autoComplete="current-password"
          maxLength={1024}
          value={password}
          onChange={(event) => setPassword(event.target.value)}
        />
      </label>
      <label>
        Type DELETE to confirm
        <input
          value={typed}
          autoComplete="off"
          onChange={(event) => setTyped(event.target.value)}
        />
      </label>
      <button
        className="btn btn-small"
        type="submit"
        disabled={busy || typed.trim().toUpperCase() !== 'DELETE'}
      >
        {busy ? 'Deleting…' : 'Delete my account'}
      </button>
    </form>
  );
}

function ChangePassword() {
  const { request, clearSession } = useAuth();
  const navigate = useNavigate();
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  async function submit(event: React.FormEvent) {
    event.preventDefault();
    if (busy) return;
    const parsed = newPasswordField.safeParse(newPassword);
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? 'Enter a valid password.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setError('The new passwords do not match.');
      return;
    }
    setBusy(true);
    setError(null);
    try {
      await request('auth/password/change', 'POST', {
        currentPassword,
        newPassword,
      });
      // The API ends every session, including this one.
      clearSession();
      navigate('/login', {
        replace: true,
        state: { notice: PASSWORD_CHANGED_NOTICE },
      });
    } catch (failure) {
      const fieldMessage =
        serverFieldMessage(failure, 'newPassword') ??
        serverFieldMessage(failure, 'currentPassword');
      if (fieldMessage) setError(fieldMessage);
      else
        toast.error(failure instanceof Error ? failure.message : 'Could not change your password.');
    } finally {
      setBusy(false);
    }
  }
  return (
    <>
      <p>Changing your password signs you out on every device.</p>
      <form
        className="profile-fields"
        onSubmit={(event) => {
          void submit(event);
        }}
      >
        <label>
          Current password
          <input
            type="password"
            autoComplete="current-password"
            required
            maxLength={1024}
            value={currentPassword}
            onChange={(event) => setCurrentPassword(event.target.value)}
          />
        </label>
        <label>
          New password
          <input
            type="password"
            autoComplete="new-password"
            required
            maxLength={1024}
            aria-describedby="change-password-hint"
            value={newPassword}
            onChange={(event) => setNewPassword(event.target.value)}
          />
          <span id="change-password-hint">{PASSWORD_HINT}</span>
        </label>
        <label>
          Confirm new password
          <input
            type="password"
            autoComplete="new-password"
            required
            maxLength={1024}
            value={confirmPassword}
            onChange={(event) => setConfirmPassword(event.target.value)}
          />
        </label>
        {error && (
          <p role="alert" className="error">
            {error}
          </p>
        )}
        <button className="btn btn-small" type="submit" disabled={busy}>
          {busy ? 'Changing…' : 'Change password'}
        </button>
      </form>
      <Link className="link" to="/forgot-password">
        Forgot your password?
      </Link>
    </>
  );
}

/** One collapsible card on the profile page. Each section opens and closes on its own. */
function ProfileSection({
  icon: Icon,
  title,
  summary,
  defaultOpen = false,
  children,
}: {
  icon: LucideIcon;
  title: string;
  summary: string;
  defaultOpen?: boolean;
  children: ReactNode;
}) {
  return (
    <details className="profile-panel profile-accordion" open={defaultOpen}>
      <summary>
        <span className="profile-accordion-icon" aria-hidden="true">
          <Icon size={18} />
        </span>
        <span className="profile-accordion-title">
          <strong>{title}</strong>
          <small>{summary}</small>
        </span>
        <ChevronDown className="profile-accordion-chevron" size={18} aria-hidden="true" />
      </summary>
      <div className="profile-accordion-body">{children}</div>
    </details>
  );
}
