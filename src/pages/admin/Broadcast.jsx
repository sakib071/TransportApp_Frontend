import { useEffect, useState } from 'react';
import * as updatesApi from '../../api/updates';
import { errorMessage } from '../../api/client';
import { useToast } from '../../context/ToastContext';
import EmptyState from '../../components/EmptyState';
import { timeAgo } from '../../utils/format';

export default function Broadcast() {
  const showToast = useToast();
  const [updates, setUpdates] = useState([]);
  const [title, setTitle] = useState('');
  const [message, setMessage] = useState('');
  const [severity, setSeverity] = useState('advisory');
  const [posting, setPosting] = useState(false);

  function load() {
    updatesApi.list().then(({ updates }) => setUpdates(updates)).catch(() => {});
  }
  useEffect(load, []);

  async function post() {
    if (title.trim().length < 4 || message.trim().length < 6) {
      showToast('Add a title and a message before publishing.');
      return;
    }
    setPosting(true);
    try {
      await updatesApi.create({ title: title.trim(), message: message.trim(), severity });
      setTitle(''); setMessage('');
      showToast('Update published.');
      load();
    } catch (err) {
      showToast(errorMessage(err));
    } finally {
      setPosting(false);
    }
  }

  return (
    <>
      <div className="page-title-row"><div><h1>Post a service update</h1><div className="sub">Publishes to every rider's feed immediately.</div></div></div>
      <div className="section" style={{ paddingTop: 12 }}>
        <div className="card">
          <div className="field"><label htmlFor="updTitle">Title</label><input id="updTitle" type="text" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Elevator restored at Central Station" /></div>
          <div className="field"><label htmlFor="updMsg">Message</label><textarea id="updMsg" value={message} onChange={(e) => setMessage(e.target.value)} placeholder="Details for riders…" /></div>
          <div className="field">
            <label>Severity</label>
            <select value={severity} onChange={(e) => setSeverity(e.target.value)}>
              <option value="info">Info</option>
              <option value="advisory">Advisory</option>
              <option value="alert">Alert</option>
            </select>
          </div>
          <button className="btn btn-primary btn-block" onClick={post} disabled={posting}>{posting ? 'Publishing…' : 'Publish update'}</button>
        </div>

        <div className="section-title">Published updates</div>
        {updates.length === 0 ? <EmptyState icon="📣" message="No updates published yet." /> : updates.map((u) => (
          <div className="card" key={u._id}>
            <div className="rcard-top"><b style={{ fontSize: 13.5 }}>{u.title}</b><span className="rcard-id">{timeAgo(u.createdAt)}</span></div>
            <div className="rcard-desc">{u.message}</div>
            <span className="sev-badge" style={{ background: 'var(--rail-tint)', color: 'var(--rail)' }}>{u.severity}</span>
          </div>
        ))}
      </div>
    </>
  );
}
