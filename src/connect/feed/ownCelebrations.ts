import { useContext, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { AuthContext } from '../../common/auth/useAuth';
import type { Celebration } from '../../common/feed/celebrations';

type OwnMember = {
  celebrationsVisible?: boolean;
  /** "MM-DD": no year. */
  birthday?: string | null;
  weddingDate?: string | null;
};
export type OwnCelebration = { type: Celebration['type']; years: number | null };

/** The signed-in member's own celebration settings, and what (if anything) they celebrate today. */
export function useOwnCelebrations(enabled: boolean) {
  const auth = useContext(AuthContext);
  const userId = auth?.user?.id;
  const request = auth?.request;
  // On failure the prompt and banner stay hidden.
  const { data } = useQuery({
    queryKey: ['members', 'me', userId],
    queryFn: () => request!<OwnMember>('members/me'),
    enabled: enabled && Boolean(userId && request),
  });
  const member = data ?? null;
  const [now] = useState(() => new Date());
  const onToday = (value?: string | null) => {
    const match = value ? /^(\d{4})-(\d{2})-(\d{2})/.exec(value) : null;
    if (!match || Number(match[2]) !== now.getMonth() + 1 || Number(match[3]) !== now.getDate())
      return null;
    return now.getFullYear() - Number(match[1]);
  };
  // A birthday has no year: any year will do to check the day.
  const birthday = onToday(member?.birthday ? `2000-${member.birthday}` : null);
  const anniversary = onToday(member?.weddingDate);
  const today: OwnCelebration | null =
    birthday !== null
      ? { type: 'BIRTHDAY', years: null }
      : anniversary !== null
        ? { type: 'WEDDING_ANNIVERSARY', years: anniversary > 0 ? anniversary : null }
        : null;
  return { sharing: member ? Boolean(member.celebrationsVisible) : null, today };
}
