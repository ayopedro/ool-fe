/**
 * Mentions travel inside post and comment text as `@[Display Name](member-uuid)`, which the API
 * reads to notify people. People only ever see and type `@Display Name`.
 */
export type Mention = { id: string; name: string };
export type MentionSegment = { text: string; mention?: Mention };

const MENTION_PATTERN =
  /@\[([^\]\n]{1,80})\]\(([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})\)/gi;

/** Splits stored text into plain runs and mentions for display. */
export function parseMentions(text: string): MentionSegment[] {
  const segments: MentionSegment[] = [];
  let last = 0;
  for (const match of text.matchAll(MENTION_PATTERN)) {
    const index = match.index ?? 0;
    if (index > last) segments.push({ text: text.slice(last, index) });
    segments.push({
      text: `@${match[1]}`,
      mention: { name: match[1], id: match[2] },
    });
    last = index + match[0].length;
  }
  if (last < text.length) segments.push({ text: text.slice(last) });
  return segments;
}

/** Stored text as people read it. */
export function plainMentions(text: string) {
  return text.replace(MENTION_PATTERN, '@$1');
}

const escape = (value: string) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** Turns the `@Name`s still present in a draft back into mention markup before it is sent. */
export function encodeMentions(text: string, mentions: Mention[]) {
  const byLength = [...new Map(mentions.map((mention) => [mention.name, mention])).values()].sort(
    (a, b) => b.name.length - a.name.length,
  );
  if (!byLength.length) return text;
  const pattern = new RegExp(
    `@(${byLength.map((mention) => escape(mention.name)).join('|')})(?![\\p{L}\\p{N}_])`,
    'gu',
  );
  return text.replace(pattern, (_, name: string) => {
    const mention = byLength.find((entry) => entry.name === name);
    return mention ? `@[${mention.name}](${mention.id})` : `@${name}`;
  });
}

/** The `@query` being typed just before the caret, if any. */
export function activeMentionQuery(
  text: string,
  caret: number,
): { start: number; query: string } | null {
  const before = text.slice(0, caret);
  const match = /(^|\s)@([^@\s][^@\n]{0,29})?$/u.exec(before);
  if (!match) return null;
  const query = match[2] ?? '';
  // Two spaces or a trailing space after a full word usually means the person moved on.
  if (/\s{2}/.test(query) || query.split(' ').length > 3) return null;
  return { start: before.length - query.length - 1, query: query.trimEnd() };
}
