import { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import * as reportsApi from '../../api/reports';
import { initials } from '../../utils/format';

export default function Profile() {
  const { user, logout } = useAuth();
  const [mine, setMine] = useState([]);

  useEffect(() => {
    reportsApi.getMine().then(({ reports }) => setMine(reports)).catch(() => {});
  }, []);

  const resolved = mine.filter((r) => r.status === 'resolved').length;
  const confirmsReceived = mine.reduce((a, r) => a + (r.confirmations ?? (r.confirmedBy ? r.confirmedBy.length : 0)), 0);

  return (
    <>
      <div className="page-title-row"><div><h1>Profile</h1></div></div>
      <div className="profile-hero">
        <div className="profile-av">{initials(user.name)}</div>
        <div>
          <div className="profile-name">{user.name}</div>
          <span className={`pill-role ${user.role === 'staff' ? 'staff' : ''}`}>{user.role}</span>
        </div>
      </div>
      <div className="stat-strip">
        <div className="s"><b>{mine.length}</b><span>Reports</span></div>
        <div className="s"><b>{resolved}</b><span>Resolved</span></div>
        <div className="s"><b>{confirmsReceived}</b><span>Confirms received</span></div>
      </div>
      <div className="card">
        <div className="section-title" style={{ marginTop: 0 }}>Account</div>
        <div className="field"><label>Display name</label><input type="text" value={user.name} disabled /></div>
        <div className="field"><label>Email</label><input type="text" value={user.email} disabled /></div>
        <div className="field"><label>Role</label><input type="text" value={user.role === 'staff' ? 'Staff' : 'Rider'} disabled /></div>
      </div>
      <button className="btn btn-outline btn-block" onClick={logout}>Log out</button>
    </>
  );
}
