import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { Check, HandHeart, Users } from 'lucide-react';
import { useAuth } from '../auth/useAuth';
import { isWorker } from '../auth/permissions';
import { GroupCover } from '../components/GroupCard';
import { Loading } from '../components/Loading';
import { ProfilePhoto } from './ProfilePhoto';
import { saveEmailPreferences } from '../notifications/emails';
import './WelcomeStep.css';

type Department = {
  id: string;
  name: string;
  tagline: string;
  image: string | null;
  hue: string | null;
};
type Group = Department & {
  access: string;
  isPrivate?: boolean;
  gender?: string | null;
};

/**
 * Shown once, the first time someone opens Oasis Connect: a photo, the departments they serve
 * in and the groups they'd like to be part of. Each department they pick asks its leader to
 * confirm them, which makes them a worker; open groups they join straight away, and groups that
 * need approval send a request.
 */
export function WelcomeStep() {
  const { user, request, updateProfile } = useAuth();
  const [departments, setDepartments] = useState<Department[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [chosen, setChosen] = useState<string[]>([]);
  const [groups, setGroups] = useState<Group[] | null>(null);
  const [groupsFailed, setGroupsFailed] = useState(false);
  const [chosenGroups, setChosenGroups] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  // Asked once here: the weekly summary and event reminders by email (off unless ticked).
  const [emails, setEmails] = useState(false);

  useEffect(() => {
    let active = true;
    request<Department[]>('departments/public')
      .then((items) => {
        if (active) setDepartments(items);
      })
      .catch(() => {
        if (active) setFailed(true);
      });
    request<Group[]>('groups')
      .then((items) => {
        if (active) setGroups(items);
      })
      .catch(() => {
        if (active) setGroupsFailed(true);
      });
    return () => {
      active = false;
    };
  }, [request]);

  if (!user?.profile) return null;
  // The account owner is already in every department, so there's nothing to ask.
  const owner = user.isSuperAdmin === true;
  const toggle = (id: string) =>
    setChosen((current) =>
      current.includes(id) ? current.filter((item) => item !== id) : [...current, id],
    );
  const toggleGroup = (id: string) =>
    setChosenGroups((current) =>
      current.includes(id) ? current.filter((item) => item !== id) : [...current, id],
    );
  // Groups they can join or ask to join now. Closed groups take requests from workers only, and
  // men's or women's groups need a gender on their profile first, so those wait for Groups.
  const worker = isWorker(user);
  const joinable =
    groups?.filter(
      (group) =>
        !group.isPrivate &&
        !group.gender &&
        (group.access === 'open' || (worker && (group.access === 'closed' || group.access === ''))),
    ) ?? null;
  const needsApproval = (group: Group) => group.access !== 'open';

  async function finish(skip: boolean) {
    if (busy) return;
    setBusy(true);
    try {
      const picked = skip ? [] : chosen;
      const pickedGroups = skip ? [] : chosenGroups;
      const [results, groupResults] = await Promise.all([
        Promise.allSettled(
          picked.map((id) => request(`departments/${encodeURIComponent(id)}/join`, 'POST')),
        ),
        Promise.allSettled(
          pickedGroups.map((id) =>
            request<{ status: 'member' | 'pending' }>(
              `groups/${encodeURIComponent(id)}/join`,
              'POST',
            ),
          ),
        ),
      ]);
      const missed = picked.filter((_, index) => results[index].status === 'rejected');
      const missedGroups = pickedGroups.filter(
        (_, index) => groupResults[index].status === 'rejected',
      );
      if (!skip && emails)
        await saveEmailPreferences({
          weeklySummary: true,
          eventReminders: true,
        }).catch(() =>
          toast.error('Your email choice wasn’t saved. You can turn it on in your profile.'),
        );
      const { onboardedAt } = await request<{ onboardedAt: string }>(
        'members/me/onboarding',
        'POST',
      );
      updateProfile({ onboardedAt });
      const missedNames = [
        ...(departments?.filter((item) => missed.includes(item.id)).map((item) => item.name) ?? []),
        ...(groups?.filter((item) => missedGroups.includes(item.id)).map((item) => item.name) ??
          []),
      ];
      const joined = groupResults.filter(
        (result) => result.status === 'fulfilled' && result.value.status === 'member',
      ).length;
      const asked =
        picked.length -
        missed.length +
        groupResults.filter(
          (result) => result.status === 'fulfilled' && result.value.status === 'pending',
        ).length;
      if (missedNames.length) {
        toast.error(
          `We couldn’t send your request to ${missedNames.join(', ')}. You can try again from Departments or Groups.`,
        );
      } else if (joined || asked) {
        toast.success(
          [
            joined ? `You joined ${joined === 1 ? '1 group' : `${joined} groups`}.` : '',
            asked
              ? `${asked === 1 ? 'Your request was' : 'Your requests were'} sent; a leader will confirm you.`
              : '',
          ]
            .filter(Boolean)
            .join(' '),
        );
      } else toast.success('Welcome to Oasis Connect!');
    } catch (failure) {
      toast.error(
        failure instanceof Error ? failure.message : 'Something went wrong. Please try again.',
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="welcome-step">
      <header className="welcome-step-head">
        <p className="welcome-step-eyebrow">Welcome</p>
        <h1>Welcome to Oasis Connect, {user.profile.firstName}!</h1>
        <p>
          {owner
            ? 'Add a photo so the church family can recognise you. You can change it later.'
            : 'A few quick things so the church family can find you. You can change them all later.'}
        </p>
      </header>

      <ProfilePhoto />

      {!owner && (
        <section className="welcome-serve" aria-labelledby="welcome-serve-title">
          <span className="welcome-serve-icon" aria-hidden="true">
            <HandHeart size={22} />
          </span>
          <div>
            <h2 id="welcome-serve-title">Do you serve in a department?</h2>
            <p>
              Pick every department you serve in at Oasis of Life. Each leader will confirm you, and
              you’ll get a notification when they do.
            </p>
          </div>
          {failed ? (
            <p role="alert" className="welcome-serve-wide">
              Departments couldn’t be loaded. You can ask to join them later from Departments.
            </p>
          ) : !departments ? (
            <div className="welcome-serve-wide">
              <Loading>Loading departments…</Loading>
            </div>
          ) : (
            <ul className="welcome-departments welcome-serve-wide">
              {departments.map((department) => {
                const on = chosen.includes(department.id);
                return (
                  <li key={department.id}>
                    <button
                      type="button"
                      aria-pressed={on}
                      disabled={busy}
                      onClick={() => toggle(department.id)}
                    >
                      <GroupCover
                        group={{
                          id: department.id,
                          name: department.name,
                          tagline: department.tagline,
                          image: department.image ?? '',
                          hue: department.hue ?? '',
                        }}
                        className="welcome-department-cover"
                      />
                      <span>
                        <strong>{department.name}</strong>
                        {department.tagline && <small>{department.tagline}</small>}
                      </span>
                      <span className="welcome-department-check" aria-hidden="true">
                        {on && <Check size={15} strokeWidth={3} />}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      )}

      {/* The account owner is in every group already. */}
      {!owner && (
        <section className="welcome-serve" aria-labelledby="welcome-groups-title">
          <span className="welcome-serve-icon" aria-hidden="true">
            <Users size={22} />
          </span>
          <div>
            <h2 id="welcome-groups-title">Would you like to join a group?</h2>
            <p>
              Groups are where friendships grow: fellowships, clubs and forums. Open groups you join
              straight away; others ask their leader first.
            </p>
          </div>
          {groupsFailed ? (
            <p role="alert" className="welcome-serve-wide">
              Groups couldn’t be loaded. You can join them later from Groups.
            </p>
          ) : !joinable ? (
            <div className="welcome-serve-wide">
              <Loading>Loading groups…</Loading>
            </div>
          ) : joinable.length === 0 ? (
            <p className="welcome-serve-wide">
              There are no groups to join here yet. You’ll find them all under Groups.
            </p>
          ) : (
            <ul className="welcome-departments welcome-serve-wide">
              {joinable.map((group) => {
                const on = chosenGroups.includes(group.id);
                return (
                  <li key={group.id}>
                    <button
                      type="button"
                      aria-pressed={on}
                      disabled={busy}
                      onClick={() => toggleGroup(group.id)}
                    >
                      <GroupCover
                        group={{
                          id: group.id,
                          name: group.name,
                          tagline: group.tagline,
                          image: group.image ?? '',
                          hue: group.hue ?? '',
                        }}
                        className="welcome-department-cover"
                      />
                      <span>
                        <strong>{group.name}</strong>
                        <small>
                          {needsApproval(group) ? 'Asks the leader first' : group.tagline}
                        </small>
                      </span>
                      <span className="welcome-department-check" aria-hidden="true">
                        {on && <Check size={15} strokeWidth={3} />}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
          {joinable && joinable.length > 0 && (
            <p className="welcome-serve-wide welcome-serve-note">
              Men’s and women’s groups, and groups for workers, are under Groups once your profile
              is set up.
            </p>
          )}
        </section>
      )}

      <label className="welcome-emails">
        <input
          type="checkbox"
          checked={emails}
          disabled={busy}
          onChange={(event) => setEmails(event.target.checked)}
        />
        <span>
          <strong>Email me a weekly summary and event reminders</strong>
          <small>
            What’s on each week, and a reminder the day before events. You can change this any time
            in your profile.
          </small>
        </span>
      </label>

      <footer className="welcome-step-actions">
        <button
          className="btn"
          type="button"
          disabled={busy}
          onClick={() => {
            void finish(false);
          }}
        >
          {busy
            ? 'Saving…'
            : owner || chosen.length + chosenGroups.length
              ? 'Continue'
              : 'Not now. Continue'}
        </button>
        <button
          className="btn btn-ghost"
          type="button"
          disabled={busy}
          onClick={() => {
            void finish(true);
          }}
        >
          Skip for now
        </button>
      </footer>
    </div>
  );
}
