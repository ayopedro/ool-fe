/**
 * How complete someone's profile is. The same steps as the app's
 * (src/features/completion.ts).
 */
export type CompletionStep = {
  key: 'photo' | 'phone' | 'about' | 'fellowship';
  label: string;
  why: string;
  done: boolean;
};

export function completionSteps(profile: {
  photoUrl?: string | null;
  phone?: string | null;
  gender?: string | null;
  dateOfBirth?: string | null;
  /** In a house fellowship, or waiting for its leader to confirm them. */
  fellowship: boolean;
}): CompletionStep[] {
  return [
    {
      key: 'photo',
      label: 'Add a profile photo',
      why: 'So the church family can recognise you.',
      done: Boolean(profile.photoUrl),
    },
    {
      key: 'phone',
      label: 'Add your phone number',
      why: 'So your leaders can reach you.',
      done: Boolean(profile.phone?.trim()),
    },
    {
      key: 'about',
      label: 'Add your gender and birthday',
      why: 'For men’s and women’s groups, and birthday wishes.',
      // Gender can be "prefer not to say", which is saved the same as no answer.
      done: Boolean(profile.dateOfBirth),
    },
    {
      key: 'fellowship',
      label: 'Join a house fellowship',
      why: 'Meet with church family near you during the week.',
      done: profile.fellowship,
    },
  ];
}

/** The share of steps done, as a whole percentage. */
export function completionPercent(steps: CompletionStep[]): number {
  if (!steps.length) return 100;
  const done = steps.filter((step) => step.done).length;
  return Math.round((done / steps.length) * 100);
}
