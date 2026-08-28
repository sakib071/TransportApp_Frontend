import { useEffect, useState } from 'react';
import * as auditApi from '../../api/audit';
import EmptyState from '../../components/EmptyState';
import { fmtDateTime } from '../../utils/format';

export default function AuditLog() {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    auditApi.list().then(({ logs }) => setLogs(logs)).finally(() => setLoading(false));
  }, []);

  return (
    <>
      <div className="page-title-row"><div><h1>Audit log</h1><div className="sub">Every moderation decision, status change, and admin action.</div></div></div>
      <div className="section" style={{ paddingTop: 12 }}>
        <div className="data-list">
          {!loading && logs.length === 0 && <EmptyState icon="🧾" message="Nothing logged yet." />}
          {logs.map((a) => (
            <div className="data-row" key={a._id}>
              <div className="drow-top">
                <div><div className="name">{a.detail}</div><div className="meta">{a.actorName} · {a.action.replace(/_/g, ' ')}</div></div>
                <div className="meta">{fmtDateTime(a.createdAt)}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}
