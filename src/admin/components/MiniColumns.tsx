/** A small row of columns for a narrow panel, each with its value and a label underneath. */
export function MiniColumns({
  items,
  label,
}: {
  items: { label: string; value: number; title: string }[];
  label: string;
}) {
  const max = Math.max(1, ...items.map((item) => item.value));
  return (
    <ol className="mini-columns" aria-label={label}>
      {items.map((item, index) => (
        <li key={item.label} title={item.title}>
          <span className="mini-columns-value">{item.value}</span>
          <span className="mini-columns-bar" aria-hidden="true">
            <span
              style={{ height: `${Math.max(item.value ? 6 : 2, (item.value / max) * 100)}%` }}
            />
          </span>
          <span
            className={`mini-columns-label${index % 2 && index !== items.length - 1 ? ' is-quiet' : ''}`}
          >
            {item.label}
          </span>
          <span className="sr-only">{item.title}</span>
        </li>
      ))}
    </ol>
  );
}
