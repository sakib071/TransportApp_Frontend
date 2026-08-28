import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import * as reportsApi from '../../api/reports';
import EmptyState from '../../components/EmptyState';
import { timeAgo } from '../../utils/format';
import { STATUS_LABEL } from '../../utils/constants';

export default function Notifications() {
  const navigate = useNavigate();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    reportsApi.getMine().then(({ reports }) => {
      const out = [];
      reports.forEach((r) => {
        r.history.forEach((h, i) => {
          if (i === 0) return; // skip the initial "submitted" entry
          out.push({ ts: h.timestamp, msg: h.note || STATUS_LABEL[h.status] || h.status, reportId: r._id });
        });
      });
      out.sort((a, b) => new Date(b.ts) - new Date(a.ts));
      setItems(out);
    }).catch(() => {}).finally(() => setLoading(false));
  }, []);

  return (
    <>
      <div className="page-title-row"><div><h1>Notifications</h1><div className="sub">Status changes on reports you've submitted.</div></div></div>
      <div className="card" style={{ marginTop: 12, padding: 0, overflow: 'hidden' }}>
        {!loading && items.length === 0 && <EmptyState icon="🔔" message="No updates yet — you'll see them here as your reports are reviewed." />}
        {items.map((n, i) => (
          <div className="notif-row" key={i} style={{ cursor: 'pointer' }} onClick={() => navigate(`/detail/${n.reportId}`)}>
            <div className="dot2"></div>
            <div>
              <div className="t">{n.msg}</div>
              <div className="m">Report #{n.reportId.slice(-6)}</div>
              <div className="ts">{timeAgo(n.ts)}</div>
            </div>
          </div>
        ))}
      </div>
    </>
  );
}
