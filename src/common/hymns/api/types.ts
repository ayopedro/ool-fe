export type HymnSummary = { number: number; title: string; section: string };

export type Hymn = HymnSummary & {
  writers: {
    name: string;
    role: 'author' | 'translator';
    /** Null when unknown, or the words are old and anonymous. */
    died: number | null;
  }[];
  /** False when the words may still be in copyright. */
  rightsConfirmed?: boolean;
  verses: { refrain: boolean; lines: string[] }[];
  previousNumber: number | null;
  nextNumber: number | null;
};
