/** The message to show for a failed request: the error's own, or the fallback. */
export function errorMessage(failure: unknown, fallback: string) {
  return failure instanceof Error ? failure.message : fallback;
}
