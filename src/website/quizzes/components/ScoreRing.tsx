export function ScoreRing({ score, total }: { score: number; total: number }) {
  const share = total ? score / total : 0;
  const radius = 34;
  const circumference = 2 * Math.PI * radius;
  return (
    <div className="quiz-ring" role="img" aria-label={`${score} out of ${total}`}>
      <svg viewBox="0 0 80 80" aria-hidden="true">
        <circle cx="40" cy="40" r={radius} className="quiz-ring-track" />
        <circle
          cx="40"
          cy="40"
          r={radius}
          className="quiz-ring-fill"
          strokeDasharray={`${share * circumference} ${circumference}`}
        />
      </svg>
      <span>
        <strong>{score}</strong>/{total}
      </span>
    </div>
  );
}
