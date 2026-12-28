export type WelcomeStepId =
  'photo' | 'gender' | 'birthday' | 'emails' | 'departments' | 'fellowship' | 'groups';

/** The questions after them saving their profile. */
const AFTER_PROFILE: WelcomeStepId[] = ['departments', 'fellowship', 'groups'];
const PROFILE: WelcomeStepId[] = ['photo', 'gender', 'birthday', 'emails'];

/**
 * One question at a time. The account owner is already in every department, so they only answer
 * the profile questions.
 */
export function welcomeSteps(owner: boolean): WelcomeStepId[] {
  return owner ? PROFILE : [...PROFILE, ...AFTER_PROFILE];
}

/** Someone who saved their profile before leaving carries on from departments. */
export function firstStep(owner: boolean, profileSaved: boolean) {
  return !owner && profileSaved ? PROFILE.length : 0;
}

/** The profile is saved when leaving its last question. */
export const savesProfile = (step: WelcomeStepId) => step === 'emails';

/** Which form fields a step checks before moving on. */
export const stepFields = (step: WelcomeStepId) =>
  step === 'gender' ? (['gender'] as const) : step === 'birthday' ? (['dateOfBirth'] as const) : [];
