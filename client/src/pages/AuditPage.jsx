import { useState, useEffect } from 'react';
import Layout from '../components/Layout/Layout';
import { getLogs } from '../services/auditService';

export default function AuditPage() {
  const [logs, setLogs] = useState([]);
  const [filterAction, setFilterAction] = useState('');
  const [filterSuccess, setFilterSuccess] = useState('');

  useEffect(() => {
    let all = getLogs();
    if (filterAction) all = all.filter((l) => l.action === filterAction);
    if (filterSuccess !== '') all = all.filter((l) => l.success === (filterSuccess === 'true'));
    setLogs(all);
  }, [filterAction, filterSuccess]);

  return (
    <Layout title="Audit Logs">
      <div className="search-bar">
        <select className="form-select" value={filterAction} onChange={(e) => setFilterAction(e.target.value)}>
          <option value="">All Actions</option>
          <option value="login">Login</option>
          <option value="logout">Logout</option>
          <option value="mfa_otp">MFA OTP</option>
          <option value="mfa_totp">MFA TOTP</option>
          <option value="mfa_security">MFA Security</option>
        </select>
        <select className="form-select" value={filterSuccess} onChange={(e) => setFilterSuccess(e.target.value)}>
          <option value="">All Results</option>
          <option value="true">Success</option>
          <option value="false">Failed</option>
        </select>
      </div>

      <div className="card">
        <div className="card-body" style={{ padding: 0 }}>
          <table className="data-table">
            <thead>
              <tr><th>Timestamp</th><th>User ID</th><th>Action</th><th>Status</th><th>MFA</th><th>Reason</th></tr>
            </thead>
            <tbody>
              {logs.map((l) => (
                <tr key={l.id}>
                  <td style={{ fontSize: '0.82rem' }}>{new Date(l.timestamp).toLocaleString()}</td>
                  <td style={{ fontFamily: 'monospace', fontSize: '0.8rem' }}>{l.userId || '—'}</td>
                  <td>{l.action}</td>
                  <td><span className={`badge ${l.success ? 'badge-active' : 'badge-suspended'}`}>{l.success ? 'Success' : 'Failed'}</span></td>
                  <td>{l.mfaUsed || '—'}</td>
                  <td style={{ fontSize: '0.82rem' }}>{l.failureReason || '—'}</td>
                </tr>
              ))}
              {logs.length === 0 && <tr><td colSpan={6} className="empty-state"><div className="empty-icon">📋</div><p>No audit logs</p></td></tr>}
            </tbody>
          </table>
        </div>
      </div>
    </Layout>
  );
}
