/**
 * The maths behind card sets ([data-stack]): on phones the cards stack like a
 * deck as you scroll; on larger screens they're dealt out from the first
 * card in each row as the set scrolls into view.
 */

export const clamp01 = (value: number) => Math.min(1, Math.max(0, value));

/** Each card sits this far below the one before when stacked, for the first few. */
export const PEEK = 12;
export const MAX_PEEKS = 3;

/** How far below the sticky top a card stops: the first few peek out, the rest sit together. */
export function stackOffset(index: number) {
  return Math.min(index, MAX_PEEKS) * PEEK;
}

/**
 * How much of a card the next one covers, 0 to 1: 0 until the next card's top
 * reaches this card's bottom, 1 once it has slid to where it stops.
 */
export function coveredAmount(
  card: { top: number; bottom: number },
  nextTop: number,
  nextStop: number,
) {
  const travel = card.bottom - nextStop;
  if (travel <= 0) return nextTop <= nextStop ? 1 : 0;
  return clamp01((card.bottom - nextTop) / travel);
}

/** The settle curve, close to cubic-bezier(.22, .8, .2, 1) for scroll progress. */
export const settle = (progress: number) => 1 - (1 - clamp01(progress)) ** 3;

/**
 * How far the set has been dealt, 0 to 1: it starts as its top enters the
 * bottom of the screen and is fully dealt by the time it's 40% of the way up.
 */
export function dealProgress(setTop: number, viewport: number) {
  return settle((viewport - setTop) / (viewport * 0.4));
}

/**
 * Where a card sits while being dealt: tucked behind the first card of its
 * row, sliding out to its place.
 */
export function dealShift(cardLeft: number, rowLeft: number, dealt: number) {
  return -(cardLeft - rowLeft) * (1 - clamp01(dealt));
}
