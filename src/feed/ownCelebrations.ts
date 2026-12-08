import { useContext, useEffect, useState } from 'react';
import { AuthContext } from '../auth/useAuth';
import type { Celebration } from './celebrations';

type OwnMember = {
  celebrationsVisible?: boolean;
  dateOfBirth?: string | null;
  weddingDate?: string | null;
};
export type OwnCelebration = {
  type: Celebration['type'];
  years: number | null;
};

/** The signed-in member's own celebration settings, and what (if anything) they celebrate today. */
export function useOwnCelebrations(enabled: boolean) {
  const auth = useContext(AuthContext);
  const userId = auth?.user?.id;
  const request = auth?.request;
  const [state, setState] = useState<{
    userId?: string;
    member: OwnMember | null;
  }>({ member: null });
  useEffect(() => {
    if (!enabled || !userId || !request) return;
    let active = true;
    request<OwnMember>('members/me')
      .then((member) => {
        if (active) setState({ userId, member });
      })
      .catch(() => {
        /* leave the prompt and banner hidden */
      });
    return () => {
      active = false;
    };
  }, [enabled, userId, request]);
  const member = state.userId === userId ? state.member : null;
  const [now] = useState(() => new Date());
  const onToday = (value?: string | null) => {
    const match = value ? /^(\d{4})-(\d{2})-(\d{2})/.exec(value) : null;
    if (!match || Number(match[2]) !== now.getMonth() + 1 || Number(match[3]) !== now.getDate())
      return null;
    return now.getFullYear() - Number(match[1]);
  };
  const birthday = onToday(member?.dateOfBirth);
  const anniversary = onToday(member?.weddingDate);
  const today: OwnCelebration | null =
    birthday !== null
      ? { type: 'BIRTHDAY', years: null }
      : anniversary !== null
        ? {
            type: 'WEDDING_ANNIVERSARY',
            years: anniversary > 0 ? anniversary : null,
          }
        : null;
  return {
    sharing: member ? Boolean(member.celebrationsVisible) : null,
    today,
  };
}
