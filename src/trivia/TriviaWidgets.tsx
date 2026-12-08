import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { BookOpenCheck, Check, Flame, Trophy } from 'lucide-react';
import { getTriviaStats } from './api';
import type { TriviaStats } from './api';
import './Trivia.css';

/** Score, current streak and best streak. */
export function TriviaStatTiles({ stats }: { stats: TriviaStats }) {
  const percent = stats.answered ? Math.round((stats.correct / stats.answered) * 100) : null;
  return (
    <dl className="trivia-stats">
      <div>
        <dt>
          <Check size={16} aria-hidden="true" />
          Score
        </dt>
        <dd>
          {stats.correct}/{stats.answered}
          {percent !== null && <small>{percent}% right</small>}
        </dd>
      </div>
      <div className={stats.streak ? 'is-hot' : undefined}>
        <dt>
          <Flame size={16} aria-hidden="true" />
          Streak
        </dt>
        <dd>
          {stats.streak} {stats.streak === 1 ? 'day' : 'days'}
          <small>
            {stats.streak
              ? stats.answeredToday
                ? 'Done for today'
                : 'Answer today to keep it'
              : 'Answer today to start one'}
          </small>
        </dd>
      </div>
      <div>
        <dt>
          <Trophy size={16} aria-hidden="true" />
          Best streak
        </dt>
        <dd>
          {stats.bestStreak} {stats.bestStreak === 1 ? 'day' : 'days'}
        </dd>
      </div>
    </dl>
  );
}

function useTriviaStats() {
  const [stats, setStats] = useState<TriviaStats | null>(null);
  useEffect(() => {
    let active = true;
    getTriviaStats()
      .then((value) => {
        if (active) setStats(value);
      })
      .catch(() => {
        /* Trivia is optional: leave it out. */
      });
    return () => {
      active = false;
    };
  }, []);
  return stats;
}

/** The member's own trivia score on their profile. Only they see it. */
export function TriviaProfileSummary() {
  const stats = useTriviaStats();
  if (!stats) return null;
  return (
    <section className="trivia-summary" aria-labelledby="trivia-summary-title">
      <div className="trivia-summary-head">
        <h2 id="trivia-summary-title">
          <BookOpenCheck size={19} aria-hidden="true" />
          Bible trivia
        </h2>
        <Link className="btn btn-small btn-ghost" to="/portal/trivia">
          {stats.answeredToday ? 'See your answers' : 'Answer today’s question'}
        </Link>
      </div>
      <TriviaStatTiles stats={stats} />
      <p className="trivia-church">Only you can see your score.</p>
    </section>
  );
}

/** A nudge on the feed until today's question is answered. */
export function TriviaNudge() {
  const stats = useTriviaStats();
  if (!stats || stats.answeredToday) return null;
  return (
    <aside className="trivia-nudge" aria-label="Bible trivia">
      <span className="trivia-nudge-icon" aria-hidden="true">
        <BookOpenCheck size={20} />
      </span>
      <div>
        <strong>Today’s Bible trivia is waiting</strong>
        <small>
          {stats.streak
            ? `Keep your ${stats.streak}-day streak going.`
            : 'One question a day for the whole church. Can you get it right?'}
        </small>
      </div>
      <Link className="btn btn-small" to="/portal/trivia">
        Answer now
      </Link>
    </aside>
  );
}
