import { useCallback, useEffect, useState } from 'react';
import * as reportsApi from '../../api/reports';
import * as categoriesApi from '../../api/categories';
import ReportCard from '../../components/ReportCard';
import FilterChips from '../../components/FilterChips';
import EmptyState from '../../components/EmptyState';
import { STATUS_FLOW, STATUS_LABEL } from '../../utils/constants';

export default function Track() {
  const [reports, setReports] = useState([]);
  const [categoryMap, setCategoryMap] = useState({});
  const [filter, setFilter] = useState('all');
  const [loading, setLoading] = useState(true);

  const load = useCallback(() => {
    reportsApi.getMine(filter === 'all' ? undefined : filter).then(({ reports }) => setReports(reports)).catch(() => {});
  }, [filter]);

  useEffect(() => {
    setLoading(true);
    categoriesApi.list().then(({ categories }) => {
      const map = {};
      categories.forEach((c) => { map[c.key] = c; });
      setCategoryMap(map);
    }).finally(() => setLoading(false));
  }, []);

  useEffect(() => { load(); }, [load]);

  const filterOptions = [{ key: 'all', label: 'All statuses' }, ...STATUS_FLOW.map((s) => ({ key: s, label: STATUS_LABEL[s] }))];

  return (
    <>
      <div className="page-title-row"><div><h1>My reports</h1><div className="sub">Everything you've submitted, and where it stands.</div></div></div>
      <div className="section" style={{ paddingTop: 12 }}>
        <FilterChips options={filterOptions} active={filter} onChange={setFilter} />
        {!loading && reports.length === 0 && <EmptyState icon="📋" message="You haven't submitted a report yet." />}
        {reports.map((r) => <ReportCard key={r._id} report={r} categories={categoryMap} onChanged={load} />)}
      </div>
    </>
  );
}
