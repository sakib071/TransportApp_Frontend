import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import * as reportsApi from '../../api/reports';
import * as categoriesApi from '../../api/categories';
import * as linesApi from '../../api/lines';
import ReportCard from '../../components/ReportCard';
import EmptyState from '../../components/EmptyState';
import { timeAgo } from '../../utils/format';

export default function Home() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [reports, setReports] = useState([]);
  const [categories, setCategories] = useState({});
  const [lineCount, setLineCount] = useState(0);

  useEffect(() => {
    reportsApi.getFeed().then(({ reports }) => setReports(reports)).catch(() => {});
    categoriesApi.list().then(({ categories }) => {
      const map = {};
      categories.forEach((c) => { map[c.key] = c; });
      setCategories(map);
    }).catch(() => {});
    linesApi.list().then(({ lines }) => setLineCount(lines.length)).catch(() => {});
  }, []);

  const active = reports.filter((r) => r.status !== 'resolved' && r.status !== 'closed');
  const resolvedMonth = reports.filter((r) => r.status === 'resolved' && new Date(r.updatedAt) >= new Date(Date.now() - 30 * 86400000)).length;
  const recent = [...reports].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)).slice(0, 7).reverse();
  const preview = reports.slice(0, 3);

  return (
    <>
      <section className="hero">
        <div>
          <div className="hero-eyebrow"><span className="dot"></span>System monitoring live</div>
          <h1>See something on the line?<br />Report it in seconds.</h1>
          <p className="lead">
            LineWatch keeps riders and transit staff on the same page — delays, hazards, overcrowding, and
            accessibility issues, tracked from the moment they're spotted to the moment they're fixed.
          </p>
          <div className="hero-ctas">
            <button className="btn btn-primary btn-lg" style={{ width: 'auto' }} onClick={() => navigate(user ? '/report' : '/login')}>
              Report an issue
            </button>
            <button className="btn btn-outline btn-lg" style={{ width: 'auto' }} onClick={() => navigate('/map')}>
              View live map
            </button>
          </div>
          <div className="hero-stats">
            <div className="hero-stat"><b>{active.length}</b><span>Open reports</span></div>
            <div className="hero-stat"><b>{resolvedMonth}</b><span>Resolved this month</span></div>
            <div className="hero-stat"><b>{lineCount || '—'}</b><span>Lines &amp; routes covered</span></div>
          </div>
        </div>
        <div className="hero-visual">
          <div className="cap">Recent activity</div>
          <div className="hero-line">
            <div className="hero-line-track"></div>
            <div className="hero-line-stations">
              {recent.length === 0 && <div className="station" style={{ background: 'rgba(255,255,255,0.3)' }}></div>}
              {recent.map((r) => {
                const c = categories[r.category];
                const color = c ? c.color : 'var(--ink-faint)';
                return <div key={r._id} className="station" style={{ color, background: color }}></div>;
              })}
            </div>
          </div>
          <div className="liveline-caption">
            <span>Recent reports</span>
            <span>{recent.length ? timeAgo(recent[recent.length - 1].createdAt) : 'no activity yet'}</span>
          </div>
        </div>
      </section>

      <div className="site-section">
        <h2>How reporting works</h2>
        <p className="section-sub">Three steps, start to finish — the same flow whether it's a five-minute delay or a broken lift.</p>
        <div className="steps">
          <div className="step-card"><div className="step-num">01 — SPOT IT</div><h4>Notice something off</h4><p>A hazard, a delay, a blocked ramp — anything affecting your ride, at any stop or on any line.</p></div>
          <div className="step-card"><div className="step-num">02 — REPORT IT</div><h4>Submit in under a minute</h4><p>Pick a category, add a location or drop a pin with GPS, attach a photo if you've got one.</p></div>
          <div className="step-card"><div className="step-num">03 — WE ACT</div><h4>Track it to resolution</h4><p>Staff review and act on it, and you can follow the status the whole way through.</p></div>
        </div>
      </div>

      <div className="site-section">
        <h2>Latest from the line</h2>
        <p className="section-sub">Recent reports confirmed by riders and approved by staff.</p>
        {preview.length === 0
          ? <EmptyState icon="🚉" message="No approved reports yet — be the first to file one." />
          : preview.map((r) => <ReportCard key={r._id} report={r} categories={categories} />)}
      </div>
    </>
  );
}
