type Sortable = {
  id: string;
  startYear: number;
  position: number;
  createdAt: string;
};

/** Newest ministry year first, then by order within the year. */
export function sortLessons<T extends Sortable>(lessons: T[]) {
  return [...lessons].sort(
    (a, b) =>
      b.startYear - a.startYear ||
      a.position - b.position ||
      a.createdAt.localeCompare(b.createdAt) ||
      a.id.localeCompare(b.id),
  );
}

/** Lessons from both places, one per id: the content editor's version wins. */
export function mergeLessons<T extends Sortable>(editor: T[], legacy: T[]) {
  const ids = new Set(editor.map((lesson) => lesson.id));
  return sortLessons([...editor, ...legacy.filter((lesson) => !ids.has(lesson.id))]);
}
