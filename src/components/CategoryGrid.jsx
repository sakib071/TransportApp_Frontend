export default function CategoryGrid({ categories, selected, onSelect }) {
  return (
    <div className="cat-grid">
      {categories.map((c) => (
        <button
          key={c.key}
          className={`cat-btn ${selected === c.key ? 'selected' : ''}`}
          style={{ '--cat-color': c.color, '--cat-tint': c.tint }}
          onClick={() => onSelect(c.key)}
        >
          <span className="ic">{c.icon}</span>{c.label}
        </button>
      ))}
    </div>
  );
}
