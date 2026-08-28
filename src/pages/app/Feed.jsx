import { useCallback, useEffect, useState } from 'react';
import * as reportsApi from '../../api/reports';
import * as updatesApi from '../../api/updates';
import * as categoriesApi from '../../api/categories';
import ReportCard from '../../components/ReportCard';
import FilterChips from '../../components/FilterChips';
import EmptyState from '../../components/EmptyState';
import { timeAgo } from '../../utils/format';

const SEV_STYLE = {
  info: { c: 'var(--rail)', t: 'var(--rail-tint)' },
  advisory: { c: 'var(--amber)', t: 'var(--amber-tint)' },
  alert: { c: 'var(--red)', t: 'var(--red-tint)' }
};

export default function Feed() {
  const [reports, setReports] = useState([]);
  const [updates, setUpdates] = useState([]);
  const [categories, setCategories] = useState([]);
  const [categoryMap, setCategoryMap] = useState({});
  const [filter, setFilter] = useState('all');
  const [loading, setLoading] = useState(true);

  const loadReports = useCallback(() => {
    reportsApi.getFeed(filter === 'all' ? undefined : filter).then(({ reports }) => setReports(reports)).catch(() => {});
  }, [filter]);

  useEffect(() => {
    setLoading(true);
    Promise.all([
      categoriesApi.list(),
      updatesApi.list()
    ]).then(([catRes, updRes]) => {
      setCategories(catRes.categories);
      const map = {};
      catRes.categories.forEach((c) => { map[c.key] = c; });
      setCategoryMap(map);
      setUpdates(updRes.updates);
    }).finally(() => setLoading(false));
  }, []);

  useEffect(() => { loadReports(); }, [loadReports]);

  const filterOptions = [{ key: 'all', label: 'All' }, ...categories.map((c) => ({ key: c.key, label: c.label }))];

  return (
    <>
      <div className="section">
        <div className="section-title">Service Updates</div>
        <div className="updates-scroll">
          {updates.length === 0 && <div className="helptext">No service updates posted yet.</div>}
          {updates.map((u) => {
            const s = SEV_STYLE[u.severity] || SEV_STYLE.info;
            return (
              <div className="update-chip" key={u._id}>
                <div className="k">{timeAgo(u.createdAt)} · {u.author?.name || 'Staff'}</div>
                <div className="t">{u.title}</div>
                <div className="m">{u.message}</div>
                <span className="sev-badge" style={{ background: s.t, color: s.c, marginTop: 6 }}>{u.severity}</span>
              </div>
            );
          })}
        </div>
      </div>

      <div className="section">
        <div className="section-title">Nearby &amp; Recent Reports</div>
        <FilterChips options={filterOptions} active={filter} onChange={setFilter} />
        {!loading && reports.length === 0 && <EmptyState icon="🚉" message="No approved public reports yet in this category." />}
        {reports.map((r) => (
          <ReportCard key={r._id} report={r} categories={categoryMap} showConfirm onChanged={loadReports} />
        ))}
      </div>
    </>
  );
}
