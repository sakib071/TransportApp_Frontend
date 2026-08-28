import { useEffect, useState } from 'react';
import * as analyticsApi from '../../api/analytics';
import * as auditApi from '../../api/audit';
import TrendChart from '../../components/TrendChart';
import BarList from '../../components/BarList';
import EmptyState from '../../components/EmptyState';
import { timeAgo } from '../../utils/format';

export default function Dashboard() {
  const [kpis, setKpis] = useState(null);
  const [trend, setTrend] = useState([]);
  const [catRows, setCatRows] = useState([]);
  const [activity, setActivity] = useState([]);

  useEffect(() => {
    analyticsApi.dashboard().then(({ kpis }) => setKpis(kpis)).catch(() => {});
    analyticsApi.trend(7).then(({ series }) => setTrend(series)).catch(() => {});
    analyticsApi.categoryBreakdown('open').then(({ breakdown }) => {
      setCatRows(breakdown.map((b) => ({ label: b.category, value: b.count, color: 'var(--rail)' })));
    }).catch(() => {});
    auditApi.list().then(({ logs }) => setActivity(logs.slice(0, 8))).catch(() => {});
  }, []);

  return (
    <>
      <div className="staff-only-banner">🛠 Staff tools — staff accounts only</div>
      <div className="page-title-row" style={{ paddingTop: 0 }}><div><h1>Dashboard</h1><div className="sub">Network-wide status at a glance.</div></div></div>

      <div className="kpi-grid" style={{ marginTop: 12 }}>
        {kpis && [
          { v: kpis.open, l: 'Open reports' },
          { v: kpis.highSeverity, l: 'High severity' },
          { v: kpis.pendingModeration, l: 'Pending moderation' },
          { v: kpis.resolvedThisWeek, l: 'Resolved this week' }
        ].map((k) => (
          <div className="kpi-card" key={k.l}><div className="v">{k.v}</div><div className="l">{k.l}</div></div>
        ))}
      </div>

      <div className="charts-2col">
        <div className="chart-card">
          <h4>Reports, last 7 days</h4>
          <div className="chart-sub">Submitted by day</div>
          <TrendChart series={trend} color="#1D3557" />
        </div>
        <div className="chart-card">
          <h4>By category</h4>
          <div className="chart-sub">Open reports right now</div>
          <BarList rows={catRows} />
        </div>
      </div>

      <div className="section-title" style={{ marginTop: 6 }}>Recent activity</div>
      <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
        {activity.length === 0 ? <EmptyState icon="🧾" message="No activity logged yet." /> : activity.map((a) => (
          <div className="notif-row" key={a._id}>
            <div className="dot2"></div>
            <div>
              <div className="t">{a.detail}</div>
              <div className="m">{a.actorName} · {a.action.replace(/_/g, ' ')}</div>
              <div className="ts">{timeAgo(a.createdAt)}</div>
            </div>
          </div>
        ))}
      </div>
    </>
  );
}
