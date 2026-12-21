import { Link } from 'react-router-dom';
import type { TriviaOverview } from '../../dashboard';
import { dayLabel, percent, shortDate } from '../../dashboardFormat';
import { MiniColumns } from '../MiniColumns';
import { OverviewPanel } from './OverviewPanel';

function weekChange(now: number, before?: number) {
  if (before === undefined) return 'played this week';
  if (now === before) return 'played this week, same as last';
  const diff = now - before;
  return `played this week, ${diff > 0 ? '+' : '−'}${Math.abs(diff)} on last`;
}

/** How the church is playing Bible trivia. Only for admins who manage it. */
export function TriviaPanel({ trivia }: { trivia: TriviaOverview }) {
  const left = trivia.questionsLeft;
  return (
    <OverviewPanel
      id="trivia-title"
      span={2}
      title="Bible trivia"
      subtitle="How the church is playing"
      aside={<Link to="/admin/trivia">Questions</Link>}
    >
      {trivia.question !== undefined && (
        <p className="overview-trivia-question">
          {trivia.question ? (
            <>
              <span>Today</span> {trivia.question.text}
              {trivia.question.reference && <small> · {trivia.question.reference}</small>}
            </>
          ) : (
            'No one has opened today’s question yet.'
          )}
        </p>
      )}
      <div className="overview-pair">
        <div>
          <span className="overview-pair-value">{trivia.answeredToday}</span>
          <span>
            answered today
            {trivia.answeredToday
              ? `, ${percent(trivia.correctToday, trivia.answeredToday)}% right`
              : ''}
          </span>
        </div>
        <div>
          <span className="overview-pair-value">{trivia.playersThisWeek}</span>
          <span>{weekChange(trivia.playersThisWeek, trivia.playersLastWeek)}</span>
        </div>
      </div>
      {trivia.daily && (
        <>
          <h3 className="overview-subhead">Answers each day</h3>
          <MiniColumns
            label="Trivia answers each day over the last fortnight"
            items={trivia.daily.map((day) => ({
              label: shortDate(day.date),
              value: day.answered,
              title: `${dayLabel(day.date)}: ${day.answered} answered, ${percent(day.correct, day.answered)}% right`,
            }))}
          />
        </>
      )}
      {left !== undefined && trivia.activeQuestions !== undefined && (
        <p className={`overview-trivia-bank${left <= 7 ? ' is-low' : ''}`}>
          {left === 0
            ? 'Every question has been asked: older ones are repeating. '
            : `${left} of ${trivia.activeQuestions} questions not asked yet. `}
          {left <= 7 && <Link to="/admin/trivia">Add more</Link>}
        </p>
      )}
    </OverviewPanel>
  );
}
