import { useAuth } from '../context/AuthContext';
import Layout from '../components/Layout/Layout';
import { getUsers, getAllUsers } from '../services/identityService';
import { getLogs } from '../services/auditService';
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import StatusBadge from '../components/Identity/StatusBadge';

function StatCard({ icon, value, label, color }) {
  return (
    <div className="stat-card">
      <div className="stat-icon" style={{ background: `${color}20`, color }}>{icon}</div>
      <div className="stat-value">{value}</div>
      <div className="stat-label">{label}</div>
    </div>
  );
}

export default function AdminDashboard() {
  const { currentUser } = useAuth();
  const navigate = useNavigate();
  const [stats, setStats] = useState({});
  const [recentLogs, setRecentLogs] = useState([]);
  const [recentUsers, setRecentUsers] = useState([]);

  useEffect(() => {
    const users = getAllUsers();
    setStats({
      total: users.length,
      students: users.filter((u) => u.userType === 'student').length,
      faculty: users.filter((u) => u.userType === 'faculty').length,
      staff: users.filter((u) => u.userType === 'staff').length,
      active: users.filter((u) => u.identityStatus === 'active').length,
      pending: users.filter((u) => u.identityStatus === 'pending').length,
      suspended: users.filter((u) => u.identityStatus === 'suspended').length,
      locked: users.filter((u) => u.lockedUntil && new Date(u.lockedUntil) > new Date()).length,
    });
    setRecentUsers(users.slice(-5).reverse());
    setRecentLogs(getLogs().slice(0, 10));
  }, []);

  return (
    <Layout title="Admin Dashboard">
      <div style={{ marginBottom: 20 }}>
        <h2 style={{ fontSize: '1.25rem' }}>Welcome back, {currentUser?.firstName}!</h2>
        <p style={{ color: 'var(--text-secondary)' }}>Here's an overview of your IAM system</p>
      </div>

      <div className="stats-grid">
        <StatCard icon="👥" value={stats.total || 0} label="Total Users" color="#4f46e5" />
        <StatCard icon="🎓" value={stats.students || 0} label="Students" color="#10b981" />
        <StatCard icon="👨‍🏫" value={stats.faculty || 0} label="Faculty" color="#f59e0b" />
        <StatCard icon="🧑‍💼" value={stats.staff || 0} label="Staff" color="#3b82f6" />
        <StatCard icon="✅" value={stats.active || 0} label="Active" color="#10b981" />
        <StatCard icon="⏳" value={stats.pending || 0} label="Pending" color="#f59e0b" />
        <StatCard icon="🚫" value={stats.suspended || 0} label="Suspended" color="#ef4444" />
        <StatCard icon="🔒" value={stats.locked || 0} label="Locked Accounts" color="#ef4444" />
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24 }}>
        <div className="card">
          <div className="card-header">
            <h3>Recent Users</h3>
            <button className="btn btn-secondary btn-sm" onClick={() => navigate('/users')}>View All</button>
          </div>
          <div className="card-body" style={{ padding: 0 }}>
            <table className="data-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Type</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {recentUsers.map((u) => (
                  <tr key={u.id}>
                    <td>
                      <div className="user-cell">
                        <div className="user-avatar">{u.firstName?.[0]}{u.lastName?.[0]}</div>
                        <div>
                          <div style={{ fontWeight: 500 }}>{u.firstName} {u.lastName}</div>
                          <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>{u.id}</div>
                        </div>
                      </div>
                    </td>
                    <td><span className={`badge badge-${u.userType}`}>{u.userType}</span></td>
                    <td><StatusBadge status={u.identityStatus} /></td>
                  </tr>
                ))}
                {recentUsers.length === 0 && (
                  <tr><td colSpan={3} style={{ textAlign: 'center', padding: 24, color: 'var(--text-secondary)' }}>No users yet</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <h3>Recent Activity</h3>
            <button className="btn btn-secondary btn-sm" onClick={() => navigate('/audit')}>View All</button>
          </div>
          <div className="card-body" style={{ padding: 0 }}>
            <table className="data-table">
              <thead>
                <tr>
                  <th>Time</th>
                  <th>Action</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {recentLogs.map((l) => (
                  <tr key={l.id}>
                    <td style={{ fontSize: '0.8rem' }}>{new Date(l.timestamp).toLocaleString()}</td>
                    <td>{l.action}</td>
                    <td>
                      <span className={`badge ${l.success ? 'badge-active' : 'badge-suspended'}`}>
                        {l.success ? 'Success' : 'Failed'}
                      </span>
                    </td>
                  </tr>
                ))}
                {recentLogs.length === 0 && (
                  <tr><td colSpan={3} style={{ textAlign: 'center', padding: 24, color: 'var(--text-secondary)' }}>No activity yet</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </Layout>
  );
}
