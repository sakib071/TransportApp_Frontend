export default function FilterChips({ options, active, onChange }) {
  return (
    <div className="filter-row">
      {options.map((o) => (
        <button
          key={o.key}
          className={`filter-chip ${active === o.key ? 'active' : ''}`}
          onClick={() => onChange(o.key)}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}
