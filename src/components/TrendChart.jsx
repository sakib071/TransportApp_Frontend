export default function TrendChart({ series, color = '#1D3557' }) {
  const W = 320, H = 118, pad = 16;
  const points = series.map((s, i) => ({
    ...s,
    label: new Date(s.date).toLocaleDateString(undefined, { weekday: 'short' }).slice(0, 2)
  }));
  const max = Math.max(...points.map((p) => p.count), 1);
  const stepX = (W - pad * 2) / ((points.length - 1) || 1);
  const pts = points.map((p, i) => ({
    x: pad + i * stepX,
    y: H - pad - (p.count / max) * (H - pad * 2),
    label: p.label
  }));
  const line = pts.map((p, i) => `${i === 0 ? 'M' : 'L'}${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');
  const area = `${line} L${pts[pts.length - 1].x.toFixed(1)},${H - pad} L${pts[0].x.toFixed(1)},${H - pad} Z`;

  return (
    <svg viewBox={`0 0 ${W} ${H + 16}`} style={{ width: '100%', height: 'auto' }}>
      <path d={area} style={{ fill: color, opacity: 0.12 }} />
      <path d={line} style={{ fill: 'none', stroke: color, strokeWidth: 2.2, strokeLinejoin: 'round', strokeLinecap: 'round' }} />
      {pts.map((p, i) => <circle key={i} cx={p.x} cy={p.y} r={2.6} style={{ fill: color }} />)}
      {pts.map((p, i) => (
        <text key={i} x={p.x} y={H + 12} textAnchor="middle" style={{ fill: '#9AA2AD', fontSize: 8.5, fontFamily: "'IBM Plex Mono',monospace" }}>
          {p.label}
        </text>
      ))}
    </svg>
  );
}
