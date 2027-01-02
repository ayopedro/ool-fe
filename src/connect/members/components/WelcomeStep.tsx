import { useEffect, useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { ArrowLeft, Check, Mail, MailX, X } from 'lucide-react';
import { Loading } from '../../../common/components/Loading';
import { useWelcome } from '../useWelcome';
import { type AboutForm, aboutDefaults, aboutSchema, needsAbout } from '../welcomeAbout';
import {
  firstStep,
  savesProfile,
  stepFields,
  welcomeSteps,
  type WelcomeStepId,
} from '../welcomeSteps';
import { ProfilePhoto } from './ProfilePhoto';
import { AgeQuestion, BirthdayQuestion, GenderQuestion } from './WelcomeQuestions';
import { WelcomeDepartments, WelcomeFellowships, WelcomeGroups } from './WelcomeTeams';
import './WelcomeStep.css';

const QUESTIONS: Record<WelcomeStepId, { title: string; intro: string }> = {
  photo: {
    title: 'Add a photo of yourself',
    intro: 'It helps the church family put a name to a face. You can skip this and add one later.',
  },
  gender: {
    title: 'What’s your gender?',
    intro:
      'The church uses it for groups and anonymous statistics. Please check it: once saved, only an admin can change it.',
  },
  birthday: {
    title: 'When’s your birthday?',
    intro: 'Just the day and month, so we can celebrate with you if you’d like.',
  },
  age: {
    title: 'Which age range are you in?',
    intro:
      'It’s only used for anonymous statistics about the church. Other members never see it, and you can change it in your profile.',
  },
  emails: {
    title: 'Would you like emails from us?',
    intro:
      'A weekly summary of what’s on, and a reminder the day before events. You can change this any time in your profile.',
  },
  departments: {
    title: 'Are you a worker?',
    intro:
      'Workers serve in one or more of the church’s departments, such as the choir, ushering or media.',
  },
  fellowship: {
    title: 'Would you like to join a house fellowship?',
    intro:
      'House fellowships meet during the week, in a home or online, to pray, study the Bible and look out for each other. Pick one that suits you, or skip this for now.',
  },
  groups: {
    title: 'Would you like to join any groups?',
    intro:
      'Groups bring people together around a shared interest or season of life. Open groups take you straight away; for the others, a leader confirms you.',
  },
};

/**
 * Shown the first time someone opens Oasis Connect: one question at a time. The welcome heading
 * stays put while each question slides in from the side they're heading towards, and a bar fills
 * as they go. The profile is saved when they answer the email question; departments and a house
 * fellowship come after, and can be skipped.
 */
export function WelcomeStep() {
  const welcome = useWelcome();
  const { user, me, busy } = welcome;
  const owner = user?.isSuperAdmin === true;
  const steps = welcomeSteps(owner);
  const [at, setAt] = useState<{ index: number; back: boolean } | null>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const moved = useRef(false);
  const form = useForm<AboutForm>({
    resolver: zodResolver(aboutSchema),
    defaultValues: aboutDefaults(me),
  });
  const { reset, trigger } = form;
  // Fill in what's already on their profile once it loads.
  useEffect(() => {
    if (me !== undefined) reset(aboutDefaults(me));
  }, [me, reset]);
  // After moving, put keyboard and screen reader focus on the new question.
  useEffect(() => {
    if (moved.current) heading.current?.focus();
  }, [at]);

  if (!user?.profile) return null;
  if (welcome.meLoading) return <Loading>Loading your profile…</Loading>;

  const index = at?.index ?? firstStep(owner, Boolean(me && !needsAbout(me)));
  const step = steps[index];
  const question = QUESTIONS[step];
  const go = (next: number) => {
    moved.current = true;
    setAt({ index: next, back: next < index });
  };
  const forward = async () => {
    const fields = stepFields(step);
    if (fields.length && !(await trigger([...fields]))) return;
    go(index + 1);
  };
  const saveProfile = (emails: boolean) =>
    form.handleSubmit(async (about) => {
      if (!(await welcome.saveAbout(about, emails))) return;
      if (index === steps.length - 1) void welcome.finish(true);
      else go(index + 1);
    })();
  const picked = welcome.chosen.length + (welcome.fellowship ? 1 : 0) + welcome.chosenGroups.length;
  const last = index === steps.length - 1;

  return (
    <div className="welcome-step">
      <header className="welcome-step-head">
        <h1>Welcome to Oasis Connect, {user.profile.firstName}!</h1>
        <div className="welcome-progress">
          <span id="welcome-progress-label">
            Question {index + 1} of {steps.length}
          </span>
          <div
            className="welcome-progress-track"
            role="progressbar"
            aria-labelledby="welcome-progress-label"
            aria-valuemin={1}
            aria-valuemax={steps.length}
            aria-valuenow={index + 1}
          >
            <span style={{ transform: `scaleX(${(index + 1) / steps.length})` }} />
          </div>
        </div>
      </header>

      <form
        key={step}
        className="welcome-question"
        data-direction={at?.back ? 'back' : 'forward'}
        noValidate
        onSubmit={(event) => {
          event.preventDefault();
          if (!savesProfile(step) && !last) void forward();
        }}
      >
        <h2 id="welcome-question" ref={heading} tabIndex={-1}>
          {question.title}
        </h2>
        <p className="welcome-question-intro">{question.intro}</p>

        <div className="welcome-question-body">
          {step === 'photo' && <ProfilePhoto bare />}
          {step === 'gender' && <GenderQuestion form={form} busy={busy} />}
          {step === 'birthday' && <BirthdayQuestion form={form} busy={busy} />}
          {step === 'age' && <AgeQuestion form={form} busy={busy} />}
          {step === 'emails' && (
            <div className="welcome-answers">
              <button
                className="btn"
                type="button"
                disabled={busy}
                onClick={() => void saveProfile(true)}
              >
                <Mail size={20} aria-hidden="true" />
                Yes, email me
              </button>
              <button
                className="btn btn-ghost"
                type="button"
                disabled={busy}
                onClick={() => void saveProfile(false)}
              >
                <MailX size={20} aria-hidden="true" />
                No thanks
              </button>
              {busy && <Loading>Saving your profile…</Loading>}
            </div>
          )}
          {step === 'departments' && (
            <>
              <div className="welcome-answers">
                {[
                  { answer: true, label: 'Yes, I’m a worker', Icon: Check },
                  { answer: false, label: 'No', Icon: X },
                ].map(({ answer, label, Icon }) => (
                  <button
                    key={label}
                    className={welcome.worker === answer ? 'btn' : 'btn btn-ghost'}
                    type="button"
                    aria-pressed={welcome.worker === answer}
                    aria-controls={answer ? 'welcome-worker-departments' : undefined}
                    aria-expanded={answer ? welcome.worker === true : undefined}
                    disabled={busy}
                    onClick={() => {
                      welcome.setWorker(answer);
                      // Not a worker: straight on to the next question.
                      if (!answer) go(index + 1);
                    }}
                  >
                    <Icon size={20} aria-hidden="true" />
                    {label}
                  </button>
                ))}
              </div>
              {/* Workers pick their departments here, opening below the answer. */}
              <div
                id="welcome-worker-departments"
                className="welcome-reveal"
                data-open={welcome.worker === true || undefined}
                inert={welcome.worker !== true}
              >
                <div>
                  <p className="welcome-reveal-lead">
                    Pick every department you serve in, and each leader will confirm you.
                  </p>
                  <WelcomeDepartments welcome={welcome} />
                </div>
              </div>
            </>
          )}
          {step === 'fellowship' && <WelcomeFellowships welcome={welcome} />}
          {step === 'groups' && (
            <WelcomeGroups welcome={welcome} gender={form.getValues('gender')} />
          )}
        </div>

        <footer className="welcome-step-actions">
          {index > 0 && (
            <button
              className="btn btn-ghost welcome-back"
              type="button"
              disabled={busy}
              onClick={() => go(index - 1)}
            >
              <ArrowLeft size={20} aria-hidden="true" />
              Back
            </button>
          )}
          {step === 'emails' ||
          (step === 'departments' && welcome.worker !== true) ? null : last ? (
            <>
              <button
                className="btn"
                type="button"
                disabled={busy}
                onClick={() => void welcome.finish(false)}
              >
                {busy ? 'Saving…' : picked ? 'Send and finish' : 'Finish'}
              </button>
              {picked > 0 && (
                <button
                  className="btn btn-ghost"
                  type="button"
                  disabled={busy}
                  onClick={() => void welcome.finish(true)}
                >
                  Skip for now
                </button>
              )}
            </>
          ) : (
            <button
              className="btn"
              type="submit"
              // Workers pick at least one department, unless the list didn't load.
              disabled={
                busy ||
                (step === 'departments' &&
                  Boolean(welcome.departments?.length) &&
                  welcome.chosen.length === 0)
              }
            >
              {step === 'photo' && !user.profile.photoUrl
                ? 'Skip for now'
                : (step === 'departments' && !welcome.departments?.length) ||
                    (step === 'fellowship' && !welcome.fellowship)
                  ? 'Skip'
                  : 'Continue'}
            </button>
          )}
        </footer>
      </form>
    </div>
  );
}
