import EmptyState from './EmptyState';

export default function BarList({ rows }) {
  if (!rows.length) return <EmptyState icon="📊" message="Nothing to show yet." />;
  const max = Math.max(...rows.map((r) => r.value), 1);
  return (
    <div className="bar-list">
      {rows.map((r) => (
        <div className="bar-row" key={r.label}>
          <div className="lbl">{r.label}</div>
          <div className="track"><div className="fill" style={{ width: `${Math.round((r.value / max) * 100)}%`, background: r.color }}></div></div>
          <div className="val">{r.value}</div>
        </div>
      ))}
    </div>
  );
}
