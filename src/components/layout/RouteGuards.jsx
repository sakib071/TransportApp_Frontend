import { Link, Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

export function ProtectedRoute({ children }) {
  const { user, loading } = useAuth();
  const location = useLocation();
  if (loading) return <div className="page-loading">Loading…</div>;
  if (!user) return <Navigate to="/login" state={{ from: location }} replace />;
  return children;
}

export function StaffRoute({ children }) {
  const { user, loading } = useAuth();
  if (loading) return <div className="page-loading">Loading…</div>;
  if (!user) return <Navigate to="/login" replace />;
  if (user.role !== 'staff') return <AccessDenied />;
  return children;
}

function AccessDenied() {
  return (
    <div className="access-block">
      <div className="ic">🔒</div>
      <h3>Staff access only</h3>
      <p>This section is for transit staff accounts.</p>
      <Link to="/feed" className="btn btn-primary" style={{ width: 'auto' }}>Go to feed</Link>
    </div>
  );
}
