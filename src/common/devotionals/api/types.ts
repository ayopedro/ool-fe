export type DevotionalAudience = 'ADULT' | 'TEEN';

/** A piece of text; Bible references carry the passage the Bible reader opens. */
export type TextSegment = { text: string; passageId?: string };

export type Devotional = {
  date: string;
  audience: DevotionalAudience;
  title: string;
  memoryVerse: { reference: TextSegment[]; text: string };
  bibleReading: TextSegment[];
  /** One item per paragraph. */
  message: TextSegment[][];
  point: { heading: string; text: TextSegment[] } | null;
  bibleInOneYear: TextSegment[] | null;
  hymn: string | null;
  previousDate: string | null;
  nextDate: string | null;
  /** Who there is a devotional for on this day. */
  audiences: DevotionalAudience[];
};

/** `date` is today at the church. */
export type DevotionalDay = { date: string; devotional: Devotional | null };

export type DevotionalYear = {
  year: number;
  audience: DevotionalAudience;
  count: number;
  firstDate: string;
  lastDate: string;
};

export type DevotionalImport = {
  audience: DevotionalAudience;
  imported: number;
  replaced: number;
  firstDate: string;
  lastDate: string;
  missingCount: number;
  missingDates: string[];
};
