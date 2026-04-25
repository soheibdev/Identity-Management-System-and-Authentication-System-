import { useAuth } from '../context/AuthContext';
import Layout from '../components/Layout/Layout';
import { getLoginHistory } from '../services/auditService';
import { useState, useEffect } from 'react';

export default function StudentDashboard() {
  const { currentUser } = useAuth();
  const [loginHistory, setLoginHistory] = useState([]);

  useEffect(() => {
    if (currentUser) {
      setLoginHistory(getLoginHistory(currentUser.id).slice(0, 5));
    }
  }, [currentUser]);

  return (
    <Layout title="Student Dashboard">
      <div style={{ marginBottom: 20 }}>
        <h2>Welcome, {currentUser?.firstName}!</h2>
        <p style={{ color: 'var(--text-secondary)' }}>Student ID: {currentUser?.id}</p>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon" style={{ background: '#e0e7ff', color: '#4f46e5' }}>🎓</div>
          <div className="stat-value">{currentUser?.program || 'N/A'}</div>
          <div className="stat-label">Program</div>
        </div>
        <div className="stat-card">
          <div className="stat-icon" style={{ background: '#d1fae5', color: '#10b981' }}>📅</div>
          <div className="stat-value">{currentUser?.entryYear || 'N/A'}</div>
          <div className="stat-label">Entry Year</div>
        </div>
        <div className="stat-card">
          <div className="stat-icon" style={{ background: '#fef3c7', color: '#f59e0b' }}>🔐</div>
          <div className="stat-value">L{currentUser?.authLevel || 1}</div>
          <div className="stat-label">Security Level</div>
        </div>
      </div>

      <div className="card">
        <div className="card-header"><h3>Recent Login History</h3></div>
        <div className="card-body" style={{ padding: 0 }}>
          <table className="data-table">
            <thead>
              <tr><th>Date</th><th>Status</th><th>MFA</th></tr>
            </thead>
            <tbody>
              {loginHistory.map((l) => (
                <tr key={l.id}>
                  <td style={{ fontSize: '0.85rem' }}>{new Date(l.timestamp).toLocaleString()}</td>
                  <td>
                    <span className={`badge ${l.success ? 'badge-active' : 'badge-suspended'}`}>
                      {l.success ? 'Success' : 'Failed'}
                    </span>
                  </td>
                  <td>{l.mfaUsed || 'None'}</td>
                </tr>
              ))}
              {loginHistory.length === 0 && (
                <tr><td colSpan={3} style={{ textAlign: 'center', padding: 24, color: 'var(--text-secondary)' }}>No login history</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </Layout>
  );
}
