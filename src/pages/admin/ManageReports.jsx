import { useCallback, useEffect, useState } from 'react';
import * as reportsApi from '../../api/reports';
import * as categoriesApi from '../../api/categories';
import ReportCard from '../../components/ReportCard';
import FilterChips from '../../components/FilterChips';
import EmptyState from '../../components/EmptyState';
import { STATUS_FLOW, STATUS_LABEL } from '../../utils/constants';

const MOD_OPTIONS = [
  { key: 'all', label: 'All' }, { key: 'pending', label: 'Pending review' },
  { key: 'approved', label: 'Approved' }, { key: 'rejected', label: 'Rejected' }, { key: 'spam', label: 'Spam' }
];

export default function ManageReports() {
  const [reports, setReports] = useState([]);
  const [categoryMap, setCategoryMap] = useState({});
  const [status, setStatus] = useState('all');
  const [moderation, setModeration] = useState('all');
  const [q, setQ] = useState('');
  const [loading, setLoading] = useState(true);

  const load = useCallback(() => {
    const params = {};
    if (status !== 'all') params.status = status;
    if (moderation !== 'all') params.moderation = moderation;
    if (q.trim()) params.q = q.trim();
    reportsApi.getManage(params).then(({ reports }) => setReports(reports)).catch(() => {});
  }, [status, moderation, q]);

  useEffect(() => {
    setLoading(true);
    categoriesApi.list().then(({ categories }) => {
      const map = {};
      categories.forEach((c) => { map[c.key] = c; });
      setCategoryMap(map);
    }).finally(() => setLoading(false));
  }, []);

  useEffect(() => { load(); }, [load]);

  const statusOptions = [{ key: 'all', label: 'All statuses' }, ...STATUS_FLOW.map((s) => ({ key: s, label: STATUS_LABEL[s] }))];

  return (
    <>
      <div className="page-title-row"><div><h1>Manage reports</h1><div className="sub">Every report — moderate, filter, and search across the network.</div></div></div>
      <div className="section" style={{ paddingTop: 12 }}>
        <div className="searchbar">
          <span className="sic">🔎</span>
          <input type="search" placeholder="Search description, location, or report ID…" value={q} onChange={(e) => setQ(e.target.value)} />
        </div>
        <FilterChips options={statusOptions} active={status} onChange={setStatus} />
        <FilterChips options={MOD_OPTIONS} active={moderation} onChange={setModeration} />
        {!loading && reports.length === 0 && <EmptyState icon="🗂️" message="No reports match these filters." />}
        {reports.map((r) => (
          <ReportCard key={r._id} report={r} categories={categoryMap} showStaffAdvance showModeration onChanged={load} />
        ))}
      </div>
    </>
  );
}
