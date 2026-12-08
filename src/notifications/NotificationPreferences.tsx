import { useEffect, useRef, useState } from 'react';
import { Loading } from '../components/Loading';
import { toast } from 'sonner';
import {
  getNotificationFellowships,
  getNotificationPreferences,
  setFellowshipMuted,
  setNotificationTypeMuted,
} from './api';
import type {
  NotificationFellowship,
  NotificationPreferences as Preferences,
  NotificationType,
} from './api';
import { EmailPreferences } from './EmailPreferences';
import './NotificationPreferences.css';

const types: { type: NotificationType; label: string; description: string }[] = [
  {
    type: 'ANNOUNCEMENT',
    label: 'Announcements',
    description: 'Published updates from the church.',
  },
  {
    type: 'EVENT_REMINDER',
    label: 'Event reminders',
    description: 'Reminders 24 hours before an event.',
  },
  {
    type: 'FELLOWSHIP_POST',
    label: 'Fellowship posts',
    description: 'New posts in your fellowships.',
  },
  {
    type: 'FELLOWSHIP_REPLY',
    label: 'Fellowship replies',
    description: 'New replies in your fellowships.',
  },
  {
    type: 'RECOGNITION',
    label: 'Recognitions',
    description: 'Public recognitions shared for you or your group.',
  },
  {
    type: 'REACTION',
    label: 'Reactions',
    description: 'When someone reacts to your posts or testimonies.',
  },
  {
    type: 'COMMENT',
    label: 'Comments',
    description: 'When someone comments on your posts.',
  },
  {
    type: 'MENTION',
    label: 'Mentions',
    description: 'When someone @mentions you in a post or comment.',
  },
  {
    type: 'MEMBERSHIP',
    label: 'Joining requests',
    description:
      'When you’re added to or accepted into a group, fellowship or department, and requests to join a fellowship you lead.',
  },
  {
    type: 'DEPARTMENT_POST',
    label: 'Department walls',
    description: 'New posts and replies on walls of departments you’re in.',
  },
  {
    type: 'GROUP_POST',
    label: 'Group walls',
    description: 'New posts and replies on your groups’ walls.',
  },
  {
    type: 'ROSTER',
    label: 'Rota duties',
    description: 'When a department puts you on its monthly rota.',
  },
  {
    type: 'QUESTION_ANSWERED',
    label: 'Answers to your questions',
    description: 'When the pastor or the Sunday school answers a question you asked.',
  },
  {
    type: 'QUESTION_ASKED',
    label: 'New questions to answer',
    description: 'For those who answer the question bank: when someone asks a new question.',
  },
  {
    type: 'NEWCOMER',
    label: 'New members',
    description: 'For the follow-up team: someone new to welcome.',
  },
  {
    type: 'REPORT',
    label: 'Reports to review',
    description: 'For those who review reports: when a member reports a post, comment or person.',
  },
];

function message(error: unknown, fallback: string) {
  return error instanceof Error ? error.message : fallback;
}

export function NotificationPreferences() {
  const [preferences, setPreferences] = useState<Preferences | null>(null);
  const [preferencesError, setPreferencesError] = useState<string | null>(null);
  const [preferenceBusy, setPreferenceBusy] = useState(false);
  const [fellowships, setFellowships] = useState<NotificationFellowship[] | null>(null);
  const [fellowshipError, setFellowshipError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);
  const version = useRef(0);

  useEffect(() => {
    const current = ++version.current;
    getNotificationPreferences()
      .then((result) => {
        if (version.current === current) setPreferences(result);
      })
      .catch((failure: unknown) => {
        if (version.current === current)
          setPreferencesError(message(failure, 'Notification preferences could not be loaded.'));
      });
    getNotificationFellowships()
      .then((result) => {
        if (version.current === current) setFellowships(result);
      })
      .catch((failure: unknown) => {
        if (version.current === current)
          setFellowshipError(message(failure, 'Your fellowships could not be loaded.'));
      });
    return () => {
      version.current += 1;
    };
  }, [attempt]);

  function retry() {
    setPreferences(null);
    setFellowships(null);
    setPreferencesError(null);
    setFellowshipError(null);
    setAttempt((value) => value + 1);
  }

  async function updatePreference(update: () => Promise<Preferences>) {
    if (preferenceBusy) return;
    const current = version.current;
    setPreferenceBusy(true);
    setPreferencesError(null);
    try {
      const result = await update();
      if (version.current === current) {
        setPreferences(result);
        toast.success('Notification preferences saved.');
      }
    } catch (failure) {
      if (version.current === current)
        toast.error(message(failure, 'Your preference could not be saved.'));
    } finally {
      if (version.current === current) setPreferenceBusy(false);
    }
  }

  return (
    <div className="notification-settings">
      <h3>By email</h3>
      <p>Choose what the church emails you. Nothing is sent until you turn it on.</p>
      <EmailPreferences />
      <h3>In Oasis Connect</h3>
      <p>
        Mute future notifications by type or fellowship. Notifications you already have stay put.
      </p>
      {preferencesError && (
        <p className="notifications-error" role="alert">
          {preferencesError}
        </p>
      )}
      {!preferences && !preferencesError && <Loading>Loading preferences…</Loading>}
      {!preferences && preferencesError && (
        <button type="button" onClick={retry}>
          Try again
        </button>
      )}
      {preferences && (
        <>
          <h3>By type</h3>
          <div className="notifications-options">
            {types.map(({ type, label, description }) => {
              const muted = preferences.mutedTypes.includes(type);
              return (
                <label className="notifications-option" key={type}>
                  <span>
                    <strong>{label}</strong>
                    <small>{description}</small>
                  </span>
                  <span className="notifications-checkbox">
                    <input
                      type="checkbox"
                      checked={muted}
                      disabled={preferenceBusy}
                      onChange={(event) =>
                        updatePreference(() => setNotificationTypeMuted(type, event.target.checked))
                      }
                    />{' '}
                    Muted
                  </span>
                </label>
              );
            })}
          </div>
          <h3>By fellowship</h3>
          {fellowshipError ? (
            <div>
              <p className="notifications-error" role="alert">
                {fellowshipError}
              </p>
              <button type="button" onClick={retry}>
                Try again
              </button>
            </div>
          ) : !fellowships ? (
            <Loading>Loading fellowships…</Loading>
          ) : fellowships.length === 0 ? (
            <p>You have no approved fellowships yet.</p>
          ) : (
            <div className="notifications-options">
              {fellowships.map((fellowship) => (
                <label className="notifications-option" key={fellowship.id}>
                  <span>
                    <strong>{fellowship.name}</strong>
                  </span>
                  <span className="notifications-checkbox">
                    <input
                      type="checkbox"
                      checked={preferences.mutedFellowshipIds.includes(fellowship.id)}
                      disabled={preferenceBusy}
                      onChange={(event) =>
                        updatePreference(() =>
                          setFellowshipMuted(fellowship.id, event.target.checked),
                        )
                      }
                    />{' '}
                    Muted
                  </span>
                </label>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}
