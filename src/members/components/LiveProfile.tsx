import { useEffect, useRef, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { queryClient } from '../../lib/queryClient';
import { ProfilePhoto } from './ProfilePhoto';
import { ProfileCompletion } from './ProfileCompletion';
import { TriviaProfileSummary } from '../../trivia/components/TriviaWidgets';
import { MyQuizzes } from '../../quizzes/components/MyQuizzes';
import { Loading } from '../../components/Loading';
import { Ban, Bell, Cake, KeyRound, Trash2, UserRound } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from 'sonner';
import { Link } from 'react-router-dom';
import { ApiError } from '../../auth/api/auth';
import { useAuth } from '../../auth/useAuth';
import { applyServerErrors, formErrorMessage } from '../../auth/formErrors';
import { FormError } from '../../components/FormError';
import { NotificationPreferences } from '../../notifications/components/NotificationPreferences';
import type { OwnMember } from '../types';
import { BlockedPeople } from '../../safety/components/Blocking';
import { errorMessage } from '../../lib/errors';
import { schema, type Form, empty, toForm } from '../profileForm';
import { DeleteAccount } from './DeleteAccount';
import { ChangePassword } from './ChangePassword';
import { ProfileSection } from './ProfileSection';

export function LiveProfile() {
  const { user, loading, request } = useAuth();
  const {
    register,
    handleSubmit,
    reset,
    setError: setFieldError,
    formState: { errors },
  } = useForm<Form>({ resolver: zodResolver(schema), defaultValues: empty });
  const [busy, setBusy] = useState(false);
  const userId = user?.id;
  const me = useQuery({
    queryKey: ['members', 'me', userId, 'profile'],
    enabled: !loading && Boolean(userId),
    // No profile yet (404) is not an error: it's an empty form to create one.
    queryFn: async () => {
      try {
        return await request<OwnMember>('members/me', 'GET');
      } catch (failure) {
        if (failure instanceof ApiError && failure.status === 404) return null;
        throw failure;
      }
    },
  });
  // What's saved, for the completion card: the last save, or what was loaded.
  const [savedNow, setSavedMember] = useState<OwnMember | null>(null);
  const savedMember = savedNow ?? me.data ?? null;
  // Dates can't change once set (an admin corrects them).
  const lockedDates = {
    dateOfBirth: Boolean(savedMember?.dateOfBirth),
    weddingDate: Boolean(savedMember?.weddingDate),
  };
  const fetching = me.isPending || (me.isFetching && me.isError);
  const loadFailed = me.isError && !me.isFetching;
  const error = loadFailed ? errorMessage(me.error, 'Could not load your profile.') : null;
  const notice = !savedMember && me.data === null ? 'Add your name to create your profile.' : null;

  // Fill the form once from what was loaded, not on later refreshes.
  const filled = useRef(false);
  useEffect(() => {
    if (me.data === undefined || filled.current) return;
    filled.current = true;
    reset(me.data ? toForm(me.data) : empty);
  }, [me.data, reset]);

  async function save(form: Form) {
    if (busy) return;
    setBusy(true);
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
      // Other cards (celebrations, profile completion) read the same details.
      void queryClient.invalidateQueries({ queryKey: ['members', 'me'] });
      void queryClient.invalidateQueries({ queryKey: ['profile-completion'] });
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
                      void me.refetch();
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
                      {...register('dateOfBirth', { disabled: lockedDates.dateOfBirth })}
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
                      {...register('weddingDate', { disabled: lockedDates.weddingDate })}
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
