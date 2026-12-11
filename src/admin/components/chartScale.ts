/* Scale and shape helpers for StackedColumns. */

export type Series<K extends string> = { key: K; label: string; color: string };

export type ColumnRow<K extends string> = Record<K, number> & { weekStart: string };

export function niceMax(value: number) {
  if (value <= 4) return 4;
  const magnitude = 10 ** Math.floor(Math.log10(value));
  for (const step of [1, 2, 2.5, 5, 10]) if (step * magnitude >= value) return step * magnitude;
  return 10 * magnitude;
}

export function ticksFor(max: number) {
  const step = max / 4;
  return [0, 1, 2, 3, 4].map((index) => Math.round(step * index));
}

const GAP = 2;

/** The outline of one stacked segment; the top segment gets rounded corners. */
export function segmentPath(
  x: number,
  base: number,
  top: number,
  barW: number,
  position: number,
  isTop: boolean,
) {
  const drawH = Math.max(0, base - top - (position > 0 ? GAP : 0));
  const bottom = base - (position > 0 ? GAP : 0);
  return isTop
    ? `M${x},${bottom} V${top + Math.min(4, drawH)} Q${x},${top} ${x + Math.min(4, barW / 2)},${top} H${x + barW - Math.min(4, barW / 2)} Q${x + barW},${top} ${x + barW},${top + Math.min(4, drawH)} V${bottom} Z`
    : `M${x},${bottom} V${top} H${x + barW} V${bottom} Z`;
}
