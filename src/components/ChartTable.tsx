import type { ColumnRow, Series } from './chartScale';

export function ChartTable<K extends string>({
  data,
  series,
  totals,
  labelFor,
  periodLabel,
}: {
  data: ColumnRow<K>[];
  series: Series<K>[];
  totals: number[];
  labelFor: (weekStart: string) => string;
  periodLabel: string;
}) {
  return (
    <div className="chart-table-wrap">
      <table className="chart-table">
        <thead>
          <tr>
            <th scope="col">{periodLabel}</th>
            {series.map((item) => (
              <th scope="col" key={item.key}>
                {item.label}
              </th>
            ))}
            <th scope="col">Total</th>
          </tr>
        </thead>
        <tbody>
          {data.map((row, index) => (
            <tr key={row.weekStart}>
              <th scope="row">{labelFor(row.weekStart)}</th>
              {series.map((item) => (
                <td key={item.key}>{row[item.key]}</td>
              ))}
              <td>{totals[index]}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
