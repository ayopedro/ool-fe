import { useState, useEffect, useCallback } from 'react';

/** Remembers answers in this browser so a refresh doesn't lose them. */
export function useDraft(token: string | null) {
  const key = token ? `ool-quiz-answers-${token.slice(0, 16)}` : null;
  const [answers, setAnswers] = useState<Record<string, number>>(() => {
    if (!key) return {};
    try {
      return JSON.parse(localStorage.getItem(key) ?? '{}') as Record<string, number>;
    } catch {
      return {};
    }
  });
  useEffect(() => {
    if (key)
      try {
        localStorage.setItem(key, JSON.stringify(answers));
      } catch {
        /* private mode */
      }
  }, [key, answers]);
  const clear = useCallback(() => {
    if (key)
      try {
        localStorage.removeItem(key);
      } catch {
        /* private mode */
      }
  }, [key]);
  return [answers, setAnswers, clear] as const;
}

export function useCountdown(deadline: string | null) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    if (!deadline) return;
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, [deadline]);
  return deadline ? Math.max(0, Math.floor((new Date(deadline).getTime() - now) / 1000)) : null;
}
