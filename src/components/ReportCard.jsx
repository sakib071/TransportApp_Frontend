import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import * as reportsApi from '../api/reports';
import { errorMessage } from '../api/client';
import { timeAgo, photoUrl } from '../utils/format';
import { STATUS_FLOW, STATUS_LABEL, STATUS_COLOR } from '../utils/constants';

export default function ReportCard({ report, categories, showConfirm, showStaffAdvance, showModeration, onChanged }) {
  const { user } = useAuth();
  const showToast = useToast();
  const navigate = useNavigate();

  const c = categories[report.category] || { label: report.category, icon: '❔', color: 'var(--ink-faint)' };
  const idx = STATUS_FLOW.indexOf(report.status);
  const nextStatus = idx >= 0 && idx < STATUS_FLOW.length - 1 ? STATUS_FLOW[idx + 1] : null;

  // confirmedBy entries may be raw ObjectId strings or populated user objects,
  // depending on whether the report was fetched with .populate('confirmedBy').
  const alreadyConfirmed = !!user && Array.isArray(report.confirmedBy) &&
    report.confirmedBy.some((entry) => (entry?.id || entry)?.toString() === user.id);

  const canConfirm = showConfirm && report.moderation === 'approved' && user?.role === 'staff';
  const canAdvance = showStaffAdvance && user?.role === 'staff' && report.moderation === 'approved' && nextStatus;
  const canModerate = showModeration && user?.role === 'staff' && report.moderation === 'pending';
  const hasActions = canConfirm || canAdvance || canModerate;

  const confirmations = report.confirmations ?? (report.confirmedBy ? report.confirmedBy.length : 0);

  console.log({ canConfirm, alreadyConfirmed, confirmedBy: report.confirmedBy, userId: user?.id });
  console.log({ moderation: report.moderation, showConfirm })
  
  async function handleConfirm(e) {
    e.stopPropagation();
    if (alreadyConfirmed) return;
    try {
      await reportsApi.confirmReport(report.id);
      showToast('Thanks — confirmation added.');
      onChanged && onChanged();
    } catch (err) { showToast(errorMessage(err)); }
  }
  async function handleAdvance(e) {
    e.stopPropagation();
    try {
      await reportsApi.updateStatus(report.id, nextStatus);
      showToast('Status updated to ' + STATUS_LABEL[nextStatus]);
      onChanged && onChanged();
    } catch (err) { showToast(errorMessage(err)); }
  }
  async function handleModerate(e, decision) {
    e.stopPropagation();
    try {
      await reportsApi.moderate(report.id, decision);
      showToast('Report ' + decision);
      onChanged && onChanged();
    } catch (err) { showToast(errorMessage(err)); }
  }

  return (
    <div className="rcard linky" onClick={() => navigate(`/detail/${report.id}`)}>
      <div className="rcard-top">
        <div className="rcard-cat"><span className="swatch" style={{ background: c.color }}></span>{c.icon} {c.label}</div>
        <div className="rcard-id">#{report.id.slice(-6)}</div>
      </div>
      <div className="rcard-desc">{report.description}</div>
      {report.photo && <img className="rcard-img" src={photoUrl(report.photo)} alt="" />}
      <div className="rcard-meta">
        <span>📍 {report.location?.label || 'Location not specified'}</span>
        <span>·</span><span>{timeAgo(report.createdAt)}</span>
        {report.line && <span>· {report.line}</span>}
        {confirmations > 1 && <span>· {confirmations} confirmations</span>}
      </div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 6 }}>
        <span className="status-pill" style={{ background: `${STATUS_COLOR[report.status]}22`, color: STATUS_COLOR[report.status] }}>
          ● {STATUS_LABEL[report.status]}
        </span>
        {report.moderation === 'pending' && <span className="status-pill" style={{ background: 'var(--amber-tint)', color: 'var(--amber)' }}>Pending review</span>}
        {report.moderation === 'rejected' && <span className="status-pill" style={{ background: 'var(--red-tint)', color: 'var(--red)' }}>Rejected</span>}
        {report.moderation === 'spam' && <span className="status-pill" style={{ background: 'var(--red-tint)', color: 'var(--red)' }}>Marked spam</span>}
      </div>
      {hasActions && (
        <div className="rcard-actions" onClick={(e) => e.stopPropagation()}>
          {canConfirm && (
            <button className="btn btn-outline btn-sm" onClick={handleConfirm} disabled={alreadyConfirmed}>
              {alreadyConfirmed ? `✓ Confirmed (${confirmations})` : `👍 I see this too (${confirmations})`}
            </button>
          )}
          {canAdvance && <button className="btn btn-ghost btn-sm" onClick={handleAdvance}>Mark {STATUS_LABEL[nextStatus]}</button>}
          {canModerate && (
            <>
              <button className="btn btn-primary btn-sm" style={{ width: 'auto' }} onClick={(e) => handleModerate(e, 'approved')}>Approve</button>
              <button className="btn btn-outline btn-sm" onClick={(e) => handleModerate(e, 'rejected')}>Reject</button>
              <button className="btn btn-danger btn-sm" onClick={(e) => handleModerate(e, 'spam')}>Spam</button>
            </>
          )}
        </div>
      )}
    </div>
  );
}
