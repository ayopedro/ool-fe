import './PieChart.css';
import { EmptyState } from '../../common/components/StateMessage';

export type PieSlice = {
  label: string;
  value: number;
  color: string;
  /** Text colour on the slice: light on dark colours, dark on light ones. */
  ink: 'light' | 'dark';
};

const SIZE = 200;
const CENTRE = SIZE / 2;
const RADIUS = 96;

function point(angle: number, radius = RADIUS) {
  return [CENTRE + radius * Math.sin(angle), CENTRE - radius * Math.cos(angle)];
}

function slicePath(start: number, end: number) {
  const [x1, y1] = point(start);
  const [x2, y2] = point(end);
  const large = end - start > Math.PI ? 1 : 0;
  return `M${CENTRE},${CENTRE} L${x1},${y1} A${RADIUS},${RADIUS} 0 ${large} 1 ${x2},${y2} Z`;
}

const percent = (value: number, total: number) => `${Math.round((value / total) * 100)}%`;

/** One whole split into a few parts, with a legend giving each part's count and share. */
export function PieChart({
  slices,
  label,
  emptyText,
}: {
  slices: PieSlice[];
  label: string;
  emptyText: string;
}) {
  const total = slices.reduce((sum, slice) => sum + slice.value, 0);
  if (total === 0) return <EmptyState size="inline">{emptyText}</EmptyState>;
  let angle = 0;
  const drawn = slices
    .filter((slice) => slice.value > 0)
    .map((slice) => {
      const start = angle;
      angle += (slice.value / total) * Math.PI * 2;
      return { ...slice, start, end: angle };
    });
  return (
    <div className="pie">
      <svg
        className="pie-chart"
        viewBox={`0 0 ${SIZE} ${SIZE}`}
        role="img"
        aria-label={`${label}: ${slices.map((slice) => `${slice.label} ${slice.value} (${percent(slice.value, total)})`).join(', ')}`}
      >
        {drawn.map((slice) => {
          const whole = drawn.length === 1;
          const [labelX, labelY] = point((slice.start + slice.end) / 2, RADIUS * 0.62);
          return (
            <g key={slice.label} className="pie-slice">
              <title>{`${slice.label}: ${slice.value.toLocaleString()} (${percent(slice.value, total)})`}</title>
              {whole ? (
                <circle cx={CENTRE} cy={CENTRE} r={RADIUS} fill={slice.color} />
              ) : (
                <path d={slicePath(slice.start, slice.end)} fill={slice.color} />
              )}
              {slice.value / total >= 0.1 && (
                <text
                  x={whole ? CENTRE : labelX}
                  y={whole ? CENTRE : labelY}
                  className={`pie-label ink-${slice.ink}`}
                  aria-hidden="true"
                >
                  {percent(slice.value, total)}
                </text>
              )}
            </g>
          );
        })}
      </svg>
      <ul className="pie-legend">
        {slices.map((slice) => (
          <li key={slice.label}>
            <span className="chart-swatch" style={{ background: slice.color }} aria-hidden="true" />
            <span className="pie-legend-label">{slice.label}</span>
            <strong>{slice.value.toLocaleString()}</strong>
            <span className="pie-legend-share">{percent(slice.value, total)}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
