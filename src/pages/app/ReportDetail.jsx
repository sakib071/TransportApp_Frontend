import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import * as reportsApi from '../../api/reports';
import * as categoriesApi from '../../api/categories';
import { errorMessage } from '../../api/client';
import { timeAgo, photoUrl } from '../../utils/format';
import { STATUS_FLOW, STATUS_LABEL, STATUS_COLOR } from '../../utils/constants';
import Timeline from '../../components/Timeline';
import EmptyState from '../../components/EmptyState';

export default function ReportDetail({ showConfirm }) {
  const { id } = useParams();
  const { user } = useAuth();
  const showToast = useToast();
  const [report, setReport] = useState(null);
  const [categoryMap, setCategoryMap] = useState({});
  const canConfirm = showConfirm && report.moderation === 'approved' && !!user;

  const [loading, setLoading] = useState(true);

  const load = useCallback(() => {
    reportsApi.getOne(id).then(({ report }) => setReport(report)).catch(() => setReport(null)).finally(() => setLoading(false));
  }, [id]);

  useEffect(() => {
    categoriesApi.list().then(({ categories }) => {
      const map = {};
      categories.forEach((c) => { map[c.key] = c; });
      setCategoryMap(map);
    }).catch(() => { });
  }, []);

  useEffect(() => { load(); }, [load]);

  if (loading) return <div className="page-loading">Loading…</div>;
  if (!report) return <EmptyState icon="❔" message="Report not found — it may have been removed." />;

  const c = categoryMap[report.category] || { label: report.category, icon: '❔', color: 'var(--ink-faint)' };
  const isStaff = user?.role === 'staff';
  const idx = STATUS_FLOW.indexOf(report.status);
  const nextStatus = idx >= 0 && idx < STATUS_FLOW.length - 1 ? STATUS_FLOW[idx + 1] : null;
  const confirmations = report.confirmations ?? (report.confirmedBy ? report.confirmedBy.length : 0);
  const userId = user?.id || user?._id;
  const alreadyConfirmed = !!userId && (report.confirmedBy || []).some((confirmation) =>
    (typeof confirmation === 'string' ? confirmation : confirmation?.id || confirmation?._id) === userId
  );

  async function handleConfirm() {
    try { await reportsApi.confirmReport(report.id); showToast('Thanks — confirmation added.'); load(); }
    catch (err) { showToast(errorMessage(err)); }
  }
  async function handleAdvance() {
    try { await reportsApi.updateStatus(report.id, nextStatus); showToast('Status updated to ' + STATUS_LABEL[nextStatus]); load(); }
    catch (err) { showToast(errorMessage(err)); }
  }
  async function handleModerate(decision) {
    try { await reportsApi.moderate(report.id, decision); showToast('Report ' + decision); load(); }
    catch (err) { showToast(errorMessage(err)); }
  }

  return (
    <>
      <div className="breadcrumb pb-5" style={{ marginTop: 16 }}><Link to="/feed" className="link-plain">← Back to feed</Link></div>
      <div className="card">
        <div className="rcard-top">
          <div className="rcard-cat" style={{ fontSize: 14 }}><span className="swatch" style={{ background: c.color }}></span>{c.icon} {c.label}</div>
          <div className="rcard-id">#{report.id.slice(-6)}</div>
        </div>
        <div style={{ fontSize: 14.5, lineHeight: 1.55, margin: '10px 0' }}>{report.description}</div>
        {report.photo && <img className="rcard-img" style={{ maxHeight: 280 }} src={photoUrl(report.photo)} alt="" />}
        <div className="rcard-meta" style={{ fontSize: 11.5 }}>
          <span>📍 {report.location?.label || 'Location not specified'}</span><span>·</span><span>{timeAgo(report.createdAt)}</span>
          {report.line && <span>· {report.line}</span>}
          {isStaff && report.reportedBy && <span>· reported by {report.reportedBy.name}</span>}
        </div>
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 6 }}>
          <span className="status-pill" style={{ background: `${STATUS_COLOR[report.status]}22`, color: STATUS_COLOR[report.status] }}>● {STATUS_LABEL[report.status]}</span>
          {report.moderation !== 'approved' && <span className="status-pill" style={{ background: 'var(--amber-tint)', color: 'var(--amber)' }}>{report.moderation}</span>}
          <span className="status-pill" style={{ background: 'var(--rail-tint)', color: 'var(--rail)' }}>{confirmations} confirmation{confirmations === 1 ? '' : 's'}</span>
        </div>
        <div className="rcard-actions">
          {canConfirm && (
            <button className="btn btn-outline btn-sm" onClick={handleConfirm} disabled={alreadyConfirmed}>
              {alreadyConfirmed ? `✓ Confirmed (${confirmations})` : `👍 I see this too (${confirmations})`}
            </button>
          )}
          {isStaff && nextStatus && report.moderation === 'approved' && <button className="btn btn-ghost btn-sm" onClick={handleAdvance}>Mark {STATUS_LABEL[nextStatus]}</button>}
          {isStaff && report.moderation === 'pending' && (
            <>
              <button className="btn btn-primary btn-sm" style={{ width: 'auto' }} onClick={() => handleModerate('approved')}>Approve</button>
              <button className="btn btn-outline btn-sm" onClick={() => handleModerate('rejected')}>Reject</button>
              <button className="btn btn-danger btn-sm" onClick={() => handleModerate('spam')}>Spam</button>
            </>
          )}
        </div>
        {!user && <div className="helptext" style={{ marginTop: 8 }}><Link to="/login" className="link-plain">Log in</Link> to confirm this report.</div>}
      </div>
      <div className="card">
        <div className="section-title" style={{ marginTop: 0 }}>History</div>
        <Timeline history={report.history} />
      </div>
    </>
  );
}
