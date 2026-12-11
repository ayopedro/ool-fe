export type QuizTab = 'questions' | 'results';

export function QuizEditorTabs({
  tab,
  onTab: setTab,
}: {
  tab: QuizTab;
  onTab: (tab: QuizTab) => void;
}) {
  return (
    <div className="directory-filters quiz-editor-tabs" role="tablist" aria-label="Quiz sections">
      <button
        type="button"
        role="tab"
        aria-selected={tab === 'questions'}
        aria-pressed={tab === 'questions'}
        onClick={() => setTab('questions')}
      >
        Questions
      </button>
      <button
        type="button"
        role="tab"
        aria-selected={tab === 'results'}
        aria-pressed={tab === 'results'}
        onClick={() => setTab('results')}
      >
        Results
      </button>
    </div>
  );
}
