/**
 * Announcements may mark words as **bold**, the way people type it in messages. Only pairs on
 * one line count, so a stray "**" is left as typed.
 */
const BOLD = /\*\*(?=\S)([^\n]*?\S)\*\*/g;

export type EmphasisSegment = { text: string; bold: boolean };

export function parseEmphasis(text: string): EmphasisSegment[] {
  const segments: EmphasisSegment[] = [];
  let last = 0;
  for (const match of text.matchAll(BOLD)) {
    if (match.index > last) segments.push({ text: text.slice(last, match.index), bold: false });
    segments.push({ text: match[1], bold: true });
    last = match.index + match[0].length;
  }
  if (last < text.length) segments.push({ text: text.slice(last), bold: false });
  return segments;
}

/** The text without its bold markers, for previews and plain text. */
export function plainEmphasis(text: string): string {
  return text.replace(BOLD, '$1');
}
