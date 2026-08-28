import { useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const NAV_ITEMS = [
  ['/home', 'Home'],
  ['/about', 'About'],
  ['/faq', 'FAQ'],
  ['/emergency', 'Emergency']
];

export default function SiteLayout() {
  const [menuOpen, setMenuOpen] = useState(false);
  const { user } = useAuth();
  const navigate = useNavigate();

  return (
    <div id="siteShell">
      <nav className="site-nav">
        <div className="site-nav-inner">
          <NavLink to="/home" className="site-brand"><span className="dot"></span>LineWatch</NavLink>
          <div className="site-links">
            {NAV_ITEMS.map(([to, label]) => (
              <NavLink key={to} to={to} className={({ isActive }) => (isActive ? 'active' : '')}>{label}</NavLink>
            ))}
          </div>
          <div className="site-cta">
            {!user && (
              <button className="btn btn-ghost btn-sm" style={{ width: 'auto' }} onClick={() => navigate('/login')}>Log in</button>
            )}
            <button className="btn btn-primary btn-sm" style={{ width: 'auto' }} onClick={() => navigate(user ? '/report' : '/login')}>
              Report an issue
            </button>
            <button className="site-hamburger" onClick={() => setMenuOpen((o) => !o)} aria-label="Menu">☰</button>
          </div>
        </div>
        <div className={`site-mobile-menu ${menuOpen ? 'open' : ''}`}>
          {NAV_ITEMS.map(([to, label]) => (
            <NavLink key={to} to={to} onClick={() => setMenuOpen(false)}>{label}</NavLink>
          ))}
          <NavLink to="/login" onClick={() => setMenuOpen(false)}>Log in</NavLink>
        </div>
      </nav>

      <main className="site-main">
        <Outlet />
      </main>

      <footer className="site-footer">
        <div className="site-footer-inner">
          <div>
            <div className="site-brand" style={{ marginBottom: 6 }}><span className="dot"></span>LineWatch</div>
            Rider reports, tracked to resolution.
          </div>
          <div className="site-footer-links">
            <NavLink to="/home">Home</NavLink>
            <NavLink to="/about">About</NavLink>
            <NavLink to="/faq">FAQ</NavLink>
            <NavLink to="/emergency">Emergency</NavLink>
            <NavLink to="/map">Live map</NavLink>
            <NavLink to="/login">Log in</NavLink>
          </div>
        </div>
      </footer>
    </div>
  );
}
