import type { Settings } from '../useQuizEditor';

export function QuizSettingsFields({
  settings,
  change,
}: {
  settings: Settings;
  change: (next: Partial<Settings>) => void;
}) {
  return (
    <div className="quiz-settings">
      <label className="is-wide">
        Title
        <input
          value={settings.title}
          maxLength={120}
          placeholder="e.g. Quiz day: the life of Joseph"
          onChange={(event) => change({ title: event.target.value })}
        />
      </label>
      <label className="is-wide">
        Instructions <small>Optional, shown before people start</small>
        <textarea
          placeholder="e.g. Ten questions on the life of Joseph"
          rows={2}
          maxLength={1000}
          value={settings.description}
          onChange={(event) => change({ description: event.target.value })}
        />
      </label>
      <label>
        Time limit (minutes) <small>Optional, from when each person starts</small>
        <input
          type="number"
          min={1}
          max={180}
          inputMode="numeric"
          value={settings.timeLimit}
          placeholder="No limit"
          onChange={(event) => change({ timeLimit: event.target.value })}
        />
      </label>
      <label>
        Close automatically at <small>Optional; you can also close it yourself</small>
        <input
          type="datetime-local"
          value={settings.closesAt}
          onChange={(event) => change({ closesAt: event.target.value })}
        />
      </label>
      <label className="is-wide quiz-settings-check">
        <input
          type="checkbox"
          checked={settings.shuffle}
          onChange={(event) => change({ shuffle: event.target.checked })}
        />{' '}
        Shuffle questions and answers for each person
      </label>
    </div>
  );
}
