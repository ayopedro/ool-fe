/** What to say when sharing today's trivia. Never gives the answer away. */
export function triviaShareText(correct: boolean, streak: number) {
  if (!correct) return 'Today’s Bible trivia at Oasis of Life caught me out! Can you get it right?';
  return streak > 1
    ? `I got today’s Bible trivia right at Oasis of Life, ${streak} days in a row! Can you?`
    : 'I got today’s Bible trivia right at Oasis of Life! Can you?';
}

/** The trivia page, for the link in a share. */
export function triviaShareUrl(origin: string) {
  return `${origin.replace(/\/+$/, '')}/portal/trivia`;
}

/**
 * Shares with the device's share sheet where there is one (phones, most browsers),
 * otherwise copies the message and link. Says which happened, or null if they cancelled.
 */
export async function shareTrivia(
  correct: boolean,
  streak: number,
): Promise<'shared' | 'copied' | null> {
  const text = triviaShareText(correct, streak);
  const url = triviaShareUrl(window.location.origin);
  if (typeof navigator.share === 'function') {
    try {
      await navigator.share({ title: 'Bible trivia', text, url });
      return 'shared';
    } catch (failure) {
      if (failure instanceof DOMException && failure.name === 'AbortError') return null;
    }
  }
  await navigator.clipboard.writeText(`${text} ${url}`);
  return 'copied';
}
