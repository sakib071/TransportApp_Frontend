import { Fragment, useCallback, useEffect, useState } from 'react';
import * as usersApi from '../../api/users';
import { errorMessage } from '../../api/client';
import { useToast } from '../../context/ToastContext';
import FilterChips from '../../components/FilterChips';
import EmptyState from '../../components/EmptyState';
import { fmtDateTime } from '../../utils/format';

const FILTERS = [
  { key: 'all', label: 'Everyone' }, { key: 'rider', label: 'Riders' },
  { key: 'staff', label: 'Staff' }, { key: 'flagged', label: 'Flagged' }
];

export default function Users() {
  const showToast = useToast();
  const [filter, setFilter] = useState('all');
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(() => {
    const params = {};
    if (filter === 'rider' || filter === 'staff') params.role = filter;
    if (filter === 'flagged') params.flagged = 'true';
    setLoading(true);
    usersApi.list(params).then(({ users }) => setUsers(users)).finally(() => setLoading(false));
  }, [filter]);

  useEffect(() => {
    let cancelled = false;
    const params = {};
    if (filter === 'rider' || filter === 'staff') params.role = filter;
    if (filter === 'flagged') params.flagged = 'true';

    usersApi.list(params)
      .then(({ users }) => { if (!cancelled) setUsers(users); })
      .finally(() => { if (!cancelled) setLoading(false); });

    return () => { cancelled = true; };
  }, [filter]);

  async function toggleFlag(id, flagged) {
    try {
      await usersApi.setFlag(id, flagged);
      showToast(flagged ? 'Account flagged.' : 'Account unflagged.');
      load();
    } catch (err) { showToast(errorMessage(err)); }
  }

  return (
    <Fragment>
      <div className="page-title-row"><div><h1>Users &amp; staff</h1><div className="sub">Everyone with a LineWatch account.</div></div></div>
      <div className="section" style={{ paddingTop: 12 }}>
        <FilterChips options={FILTERS} active={filter} onChange={setFilter} />
        {/* <div className="dhead" style={{ gridTemplateColumns: '1.4fr 0.7fr 0.7fr 0.7fr 1fr', fontSize: 10.5, color: 'var(--ink-faint)', fontFamily: 'var(--font-mono)', textTransform: 'uppercase' }}>
          <span>Name</span><span>Role</span><span>Reports</span><span>Confirms</span><span>Status</span>
        </div> */}
        <div className="data-list">
          {!loading && users.length === 0 && <EmptyState icon="🧑" message="No accounts match this filter." />}
          {users.map((u) => (
            <div className="data-row" key={u.id}>
              <div className="drow-top">
                <div><div className="name">{u.name}</div><div className="meta">Joined {fmtDateTime(u.joinedAt)}</div></div>
                <span className={`pill-role ${u.role === 'staff' ? 'staff' : ''}`}>{u.role}</span>
              </div>
              <div className="meta" style={{ marginTop: 6 }}>{u.reportsCount} report{u.reportsCount === 1 ? '' : 's'} · {u.confirmationsReceived} confirmation{u.confirmationsReceived === 1 ? '' : 's'} received</div>
              <div className="actions">
                {u.flagged ? (
                  <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                    <span className="pill-flagged">Flagged</span>
                    <button className="btn btn-outline btn-sm" onClick={() => toggleFlag(u.id, false)}>Unflag</button>
                  </div>
                ) : (
                  <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                    <span className="pill-active w-full">Active</span>
                    <button className="btn btn-outline btn-sm" onClick={() => toggleFlag(u.id, true)}>Flag account</button>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </Fragment>
  );
}
