import type { getTriviaBank } from '../../../common/trivia/api/trivia';

type Bank = Awaited<ReturnType<typeof getTriviaBank>>['bank'];

export function TriviaBankMetrics({ bank }: { bank: Bank }) {
  return (
    <div className="admin-metrics trivia-bank-metrics">
      <div className="admin-metric">
        <span>In use</span>
        <strong>{bank.active}</strong>
      </div>
      <div className="admin-metric">
        <span>Retired</span>
        <strong>{bank.retired}</strong>
      </div>
      <div className="admin-metric">
        <span>Days asked so far</span>
        <strong>{bank.daysAsked}</strong>
      </div>
      <div className="admin-metric">
        <span>Days left before repeats</span>
        <strong>{Math.max(0, bank.active - bank.daysAsked)}</strong>
      </div>
    </div>
  );
}
