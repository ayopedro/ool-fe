export type HymnSummary = { number: number; title: string; section: string };

export type Hymn = HymnSummary & {
  writers: {
    name: string;
    role: 'author' | 'translator';
    /** Null when the words are old and anonymous. */
    died: number | null;
  }[];
  verses: { refrain: boolean; lines: string[] }[];
  previousNumber: number | null;
  nextNumber: number | null;
};
