import { useEffect, useState } from 'react';
import * as analyticsApi from '../../api/analytics';
import * as categoriesApi from '../../api/categories';
import TrendChart from '../../components/TrendChart';
import BarList from '../../components/BarList';

export default function Analytics() {
  const [trend, setTrend] = useState([]);
  const [sevRows, setSevRows] = useState([]);
  const [hotspotRows, setHotspotRows] = useState([]);
  const [catRows, setCatRows] = useState([]);

  useEffect(() => {
    analyticsApi.trend(14).then(({ series }) => setTrend(series)).catch(() => {});
    analyticsApi.severityMix().then(({ severity }) => {
      setSevRows([
        { label: 'Low', value: severity.low, color: 'var(--teal)' },
        { label: 'Medium', value: severity.medium, color: 'var(--amber)' },
        { label: 'High', value: severity.high, color: 'var(--red)' }
      ]);
    }).catch(() => {});
    analyticsApi.hotspots().then(({ hotspots }) => {
      setHotspotRows(hotspots.map((h) => ({ label: h.label, value: h.count, color: 'var(--rail)' })));
    }).catch(() => {});
    Promise.all([analyticsApi.categoryBreakdown(), categoriesApi.list()]).then(([{ breakdown }, { categories }]) => {
      const map = {};
      categories.forEach((c) => { map[c.key] = c; });
      setCatRows(breakdown.map((b) => ({ label: map[b.category]?.label || b.category, value: b.count, color: map[b.category]?.color || 'var(--rail)' })));
    }).catch(() => {});
  }, []);

  return (
    <>
      <div className="page-title-row"><div><h1>Analytics</h1><div className="sub">Where issues cluster, and how the queue is trending.</div></div></div>

      <div className="charts-2col" style={{ marginTop: 12 }}>
        <div className="chart-card">
          <h4>Reports, last 14 days</h4>
          <div className="chart-sub">All submissions by day</div>
          <TrendChart series={trend} color="#6B5B95" />
        </div>
        <div className="chart-card">
          <h4>Severity mix</h4>
          <div className="chart-sub">Across all open reports</div>
          <BarList rows={sevRows} />
        </div>
      </div>

      <div className="chart-card">
        <h4>Hotspots</h4>
        <div className="chart-sub">Top reported locations, all time</div>
        <BarList rows={hotspotRows} />
      </div>

      <div className="chart-card">
        <h4>By category</h4>
        <div className="chart-sub">All reports, all time</div>
        <BarList rows={catRows} />
      </div>
    </>
  );
}
