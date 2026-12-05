/**
 * How complete someone's profile is. The same steps as the app's
 * (src/features/completion.ts).
 */
export type CompletionStep = {
  key: 'photo' | 'phone' | 'about' | 'teams'
  label: string
  why: string
  done: boolean
}

export function completionSteps(profile: {
  photoUrl?: string | null
  phone?: string | null
  gender?: string | null
  dateOfBirth?: string | null
  teams: number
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
      done: Boolean(
        profile.gender &&
          profile.gender !== 'UNSPECIFIED' &&
          profile.dateOfBirth,
      ),
    },
    {
      key: 'teams',
      label: 'Join a group or department',
      why: 'Find your people and get involved.',
      done: profile.teams > 0,
    },
  ]
}

/** The share of steps done, as a whole percentage. */
export function completionPercent(steps: CompletionStep[]): number {
  if (!steps.length) return 100
  const done = steps.filter((step) => step.done).length
  return Math.round((done / steps.length) * 100)
}
