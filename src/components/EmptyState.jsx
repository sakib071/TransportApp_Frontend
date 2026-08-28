export default function EmptyState({ icon, message }) {
  return (
    <div className="empty">
      <div className="ic">{icon}</div>
      <p>{message}</p>
    </div>
  );
}
