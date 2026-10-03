import { useEffect, useState } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import * as reportsApi from '../../api/reports';
import * as categoriesApi from '../../api/categories';
import { initials, timeAgo } from '../../utils/format';

export default function AppLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [moreOpen, setMoreOpen] = useState(false);
  const [reports, setReports] = useState([]);
  const [categories, setCategories] = useState({});

  const staff = user?.role === 'staff';

  useEffect(() => {
    reportsApi.getFeed().then(({ reports }) => setReports(reports)).catch(() => {});
    categoriesApi.list().then(({ categories }) => {
      const map = {};
      categories.forEach((c) => { map[c.key] = c; });
      setCategories(map);
    }).catch(() => {});
  }, []);

  const activeReports = reports.filter((r) => r.status !== 'resolved' && r.status !== 'closed');
  const highCount = activeReports.filter((r) => r.severity === 'high').length;
  const recentStations = [...reports].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)).slice(0, 7).reverse();

  return (
    <div id="appShell">
      <header className="app-header">
        <div className="app-header-inner">
          <div className="header-top">
            <NavLink to="/feed" className="brand"><span className="dot"></span>LineWatch</NavLink>
            <div className="header-right">
              <div className="user-chip" onClick={() => navigate(user ? '/profile' : '/login')}>
                {user ? <><span className="av">{initials(user.name)}</span>{user.name}</> : 'Log in'}
              </div>
            </div>
          </div>
          <div className="header-sub">
            {activeReports.length} OPEN REPORT{activeReports.length === 1 ? '' : 'S'} · {highCount} HIGH SEVERITY
          </div>
          <div className="liveline">
            <div className="liveline-track">
              <div className="liveline-stations">
                {recentStations.length === 0 && <div className="station" style={{ background: 'rgba(255,255,255,0.3)' }}></div>}
                {recentStations.map((r) => {
                  const c = categories[r.category];
                  const color = c ? c.color : 'var(--ink-faint)';
                  const active = r.status !== 'resolved' && r.status !== 'closed';
                  return (
                    <div key={r._id} className="station" style={{ color, background: color }}>
                      {active && <div className="pulse"></div>}
                    </div>
                  );
                })}
              </div>
            </div>
            <div className="liveline-caption">
              <span>Recent reports</span>
              <span>{recentStations.length ? timeAgo(recentStations[recentStations.length - 1].createdAt) : 'no activity yet'}</span>
            </div>
          </div>
        </div>
      </header>

      <div className="app-body">
        <Sidebar staff={staff} user={user} onLogout={logout} activeKey={location.pathname} />
        <div className="app-content">
          <div className="content-inner">
            <Outlet />
          </div>
        </div>
      </div>

      <Tabbar staff={staff} activeKey={location.pathname} onMore={() => setMoreOpen(true)} />
      {moreOpen && (
        <MoreSheet
          user={user}
          staff={staff}
          onClose={() => setMoreOpen(false)}
          onLogout={() => { setMoreOpen(false); logout(); }}
        />
      )}
    </div>
  );
}

function SideLink({ to, icon, label, badge, activeKey }) {
  const active = activeKey === to;
  return (
    <NavLink to={to} className={`side-link ${active ? 'active' : ''}`}>
      <span className="ic">{icon}</span>{label}
      {!!badge && <span className="cb">{badge}</span>}
    </NavLink>
  );
}

function Sidebar({ staff, user, onLogout, activeKey }) {
  return (
    <aside className="app-sidebar">
      <div className="side-group">
        <div className="side-group-label">Rider</div>
        <SideLink to="/feed" icon="🚉" label="Feed" activeKey={activeKey} />
        <SideLink to="/map" icon="🗺️" label="System map" activeKey={activeKey} />
        <SideLink to="/report" icon="➕" label="Report an issue" activeKey={activeKey} />
        <SideLink to="/track" icon="📋" label="My reports" activeKey={activeKey} />
        <SideLink to="/notifications" icon="🔔" label="Notifications" activeKey={activeKey} />
        <SideLink to="/profile" icon="👤" label="Profile" activeKey={activeKey} />
      </div>
      {staff && (
        <div className="side-group">
          <div className="side-group-label">Staff tools</div>
          <SideLink to="/admin" icon="📊" label="Dashboard" activeKey={activeKey} />
          <SideLink to="/admin/reports" icon="🗂️" label="Manage reports" activeKey={activeKey} />
          {/* <SideLink to="/admin/analytics" icon="📈" label="Analytics" activeKey={activeKey} /> */}
          <SideLink to="/admin/broadcast" icon="📣" label="Broadcast" activeKey={activeKey} />
          <SideLink to="/admin/users" icon="🧑" label="Users & staff" activeKey={activeKey} />
          <SideLink to="/admin/routes" icon="🛤️" label="Routes & categories" activeKey={activeKey} />
          {/* <SideLink to="/admin/audit" icon="🧾" label="Audit log" activeKey={activeKey} /> */}
        </div>
      )}
      <div className="side-group">
        <div className="side-group-label">Info</div>
        <SideLink to="/about" icon="ℹ️" label="About" activeKey={activeKey} />
        <SideLink to="/faq" icon="❓" label="FAQ" activeKey={activeKey} />
        <SideLink to="/emergency" icon="🚨" label="Emergency" activeKey={activeKey} />
      </div>
      <div className="side-foot">
        {user ? (
          <>
            <div className="who">{user.name}</div>
            <div className="role">{user.role}</div>
            <button className="btn btn-outline btn-sm btn-block" onClick={onLogout}>Log out</button>
          </>
        ) : (
          <NavLink to="/login" className="btn btn-primary btn-block">Log in</NavLink>
        )}
      </div>
    </aside>
  );
}

function Tabbar({ staff, activeKey, onMore }) {
  const items = [
    { to: '/feed', ic: '🚉', label: 'Feed' },
    { to: '/map', ic: '🗺️', label: 'Map' },
    { to: '/report', ic: '➕', label: 'Report' },
    staff ? { to: '/admin', ic: '📊', label: 'Dashboard' } : { to: '/track', ic: '📋', label: 'My reports' }
  ];
  return (
    <nav className="tabbar">
      {items.map((i) => (
        <NavLink key={i.to} to={i.to} className={`tab ${activeKey === i.to ? 'active' : ''}`}>
          <span className="ic">{i.ic}</span>{i.label}
        </NavLink>
      ))}
      <button className="tab" onClick={onMore}><span className="ic">☰</span>More</button>
    </nav>
  );
}

function MoreLinkGroup({ label, items, onNavigate }) {
  return (
    <>
      <div className="more-section-label">{label}</div>
      <div className="more-grid">
        {items.map(([to, ic, l]) => (
          <NavLink key={to} to={to} className="more-link" onClick={onNavigate}>
            <span className="ic">{ic}</span>{l}
          </NavLink>
        ))}
      </div>
    </>
  );
}

function MoreSheet({ user, staff, onClose, onLogout }) {
  return (
    <div className="modal-backdrop open" onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="modal">
        <h3>More</h3>
        <div className="sub">{user ? `Signed in as ${user.name} · ${user.role}` : 'Not signed in'}</div>
        <MoreLinkGroup label="Rider" items={[['/notifications', '🔔', 'Notifications'], ['/profile', '👤', 'Profile']]} onNavigate={onClose} />
        {staff && (
          <MoreLinkGroup
            label="Staff tools"
            onNavigate={onClose}
            items={[
              ['/admin/reports', '🗂️', 'Manage reports'],
              ['/admin/analytics', '📈', 'Analytics'],
              ['/admin/broadcast', '📣', 'Broadcast'],
              ['/admin/users', '🧑', 'Users'],
              ['/admin/routes', '🛤️', 'Routes & cats'],
              // ['/admin/audit', '🧾', 'Audit log']
            ]}
          />
        )}
        <MoreLinkGroup label="Info" onNavigate={onClose} items={[['/about', 'ℹ️', 'About'], ['/faq', '❓', 'FAQ'], ['/emergency', '🚨', 'Emergency']]} />
        {user ? (
          <button className="btn btn-outline btn-block" style={{ marginTop: 14 }} onClick={onLogout}>Log out</button>
        ) : (
          <NavLink to="/login" className="btn btn-primary btn-block" style={{ marginTop: 14, display: 'flex' }} onClick={onClose}>Log in</NavLink>
        )}
      </div>
    </div>
  );
}
