import { useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, ChevronRight, Circle, X } from 'lucide-react';
import { useAuth } from '../../auth/useAuth';
import { completionPercent, completionSteps, type CompletionStep } from '../completion';
import type { OwnMember } from '../types';
import { useQuery } from '@tanstack/react-query';
import './ProfileCompletion.css';

type Details = Pick<OwnMember, 'phone' | 'gender' | 'dateOfBirth'>;

const dismissKey = (userId: string) => `ool-profile-completion-hidden:${userId}`;

function isDismissed(userId: string) {
  try {
    return localStorage.getItem(dismissKey(userId)) !== null;
  } catch {
    return false;
  }
}

/**
 * How complete your profile is, with what's left to do, as in the app. Shown
 * on the community feed and your profile; nothing once it's complete, or
 * while it loads. On the profile page, pass the details being edited there so
 * it keeps up as they save.
 */
export function ProfileCompletion({
  details,
  onProfilePage = false,
}: {
  details?: Details | null;
  onProfilePage?: boolean;
}) {
  const { user, request } = useAuth();
  const userId = user?.id;
  // Hidden from the feed once dismissed; it stays on the profile page.
  const [dismissedFor, setDismissedFor] = useState<string | null>(null);
  const dismissed =
    !onProfilePage && Boolean(userId) && (dismissedFor === userId || isDismissed(userId!));
  const fetchMember = details === undefined;

  // If anything fails to load, it stays hidden.
  const { data: loaded } = useQuery({
    queryKey: ['profile-completion', userId, fetchMember],
    enabled: Boolean(userId) && !dismissed,
    queryFn: async () => {
      const [member, groups, departments] = await Promise.all([
        fetchMember ? request<OwnMember>('members/me') : Promise.resolve(null),
        request<unknown[]>('groups/mine'),
        request<unknown[]>('departments/mine'),
      ]);
      return { member, teams: groups.length + departments.length };
    },
  });

  const member = details === undefined ? loaded?.member : details;
  if (dismissed || !user?.profile || !loaded || !member) return null;
  const steps = completionSteps({
    ...member,
    photoUrl: user.profile.photoUrl,
    teams: loaded.teams,
  });
  const percent = completionPercent(steps);
  if (percent === 100) return null;
  const left = steps.filter((step) => !step.done).length;

  function dismiss() {
    if (!userId) return;
    try {
      localStorage.setItem(dismissKey(userId), new Date().toISOString());
    } catch {
      /* hide it for now anyway */
    }
    setDismissedFor(userId);
  }

  const where = (step: CompletionStep) =>
    step.key === 'teams' ? '/portal/groups' : onProfilePage ? null : '/portal/profile';

  return (
    <section className="profile-completion" aria-labelledby="profile-completion-title">
      <div className="profile-completion-head">
        <div>
          <h2 id="profile-completion-title">Complete your profile</h2>
          <p>
            {left === 1 ? 'One thing left' : `${left} things left`} to help the church family know
            you.
          </p>
        </div>
        <strong aria-hidden="true">{percent}%</strong>
        {!onProfilePage && (
          <button
            type="button"
            className="profile-completion-dismiss"
            onClick={dismiss}
            aria-label="Hide this. You can still finish your profile from your profile page."
            title="Hide"
          >
            <X size={18} aria-hidden="true" />
          </button>
        )}
      </div>
      <div
        className="profile-completion-track"
        role="progressbar"
        aria-label="Profile complete"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={percent}
      >
        <span style={{ width: `${percent}%` }} />
      </div>
      <ul>
        {steps.map((step) => {
          const to = step.done ? null : where(step);
          const body = (
            <>
              {step.done ? (
                <CheckCircle2 className="is-done" size={20} aria-hidden="true" />
              ) : (
                <Circle size={20} aria-hidden="true" />
              )}
              <span>
                <strong>{step.label}</strong>
                {!step.done && (
                  <small>
                    {step.why}
                    {onProfilePage && !to
                      ? step.key === 'photo'
                        ? ' Add it above.'
                        : ' Add it below.'
                      : ''}
                  </small>
                )}
              </span>
              {to && <ChevronRight size={18} aria-hidden="true" />}
            </>
          );
          return (
            <li key={step.key} className={step.done ? 'is-done' : undefined}>
              {to ? <Link to={to}>{body}</Link> : <div>{body}</div>}
              {step.done && <span className="sr-only">Done</span>}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
