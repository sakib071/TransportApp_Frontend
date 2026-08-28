export function timeAgo(ts) {
  const s = Math.floor((Date.now() - new Date(ts).getTime()) / 1000);
  if (s < 60) return `${s}s ago`;
  if (s < 3600) return `${Math.floor(s / 60)}m ago`;
  if (s < 86400) return `${Math.floor(s / 3600)}h ago`;
  return `${Math.floor(s / 86400)}d ago`;
}

export function fmtDateTime(ts) {
  return new Date(ts).toLocaleString(undefined, { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' });
}

export function initials(name) {
  return (name || '?').trim().split(/\s+/).map((w) => w[0]).slice(0, 2).join('').toUpperCase();
}

// Report photos come back as a relative path (e.g. "/uploads/photo-x.jpg")
// served by the API server, not the Vite dev server — needs the API origin prefixed.
export function photoUrl(path) {
  if (!path) return null;
  if (/^https?:\/\//.test(path)) return path;
  const origin = import.meta.env.VITE_API_ORIGIN || 'http://localhost:5000';
  return origin + path;
}
