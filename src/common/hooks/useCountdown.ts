import { useCallback, useEffect, useState } from 'react';

/** How long to wait before asking for another emailed code: the API refuses sooner. */
export const CODE_RESEND_SECONDS = 60;

/** Seconds left until `endsAt`, rounded up so the count never shows 0 while still waiting. */
export function secondsLeft(endsAt: number, now = Date.now()) {
  return Math.max(0, Math.ceil((endsAt - now) / 1000));
}

/** "0:42" for 42 seconds. */
export function formatWait(seconds: number) {
  const minutes = Math.floor(seconds / 60);
  return `${minutes}:${String(seconds % 60).padStart(2, '0')}`;
}

/**
 * Counts down from a start time, ticking each second. Works from the end time rather than
 * counting ticks, so it stays right when a phone sleeps or the tab is in the background.
 */
export function useCountdown() {
  const [endsAt, setEndsAt] = useState(0);
  const [remaining, setRemaining] = useState(0);

  useEffect(() => {
    if (!endsAt) return;
    const tick = () => {
      const left = secondsLeft(endsAt);
      setRemaining(left);
      if (!left) setEndsAt(0);
    };
    tick();
    const timer = window.setInterval(tick, 1000);
    return () => window.clearInterval(timer);
  }, [endsAt]);

  const start = useCallback((seconds: number) => {
    setEndsAt(Date.now() + seconds * 1000);
  }, []);

  return { remaining, start };
}
