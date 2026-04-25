import { useAuth } from '../context/AuthContext';
import Layout from '../components/Layout/Layout';
import { getUsers } from '../services/identityService';
import { useState, useEffect } from 'react';
import StatusBadge from '../components/Identity/StatusBadge';

export default function FacultyDashboard() {
  const { currentUser } = useAuth();
  const [students, setStudents] = useState([]);

  useEffect(() => {
    const dept = currentUser?.primaryDepartment || currentUser?.department;
    const all = getUsers({ userType: 'student' });
    if (dept) {
      setStudents(all.filter((s) => s.department === dept));
    } else {
      setStudents(all.slice(0, 20));
    }
  }, [currentUser]);

  return (
    <Layout title="Faculty Dashboard">
      <div style={{ marginBottom: 20 }}>
        <h2>Welcome, Prof. {currentUser?.lastName}</h2>
        <p style={{ color: 'var(--text-secondary)' }}>
          Department: {currentUser?.primaryDepartment || currentUser?.department || 'N/A'}
        </p>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon" style={{ background: '#d1fae520', color: '#10b981' }}>🎓</div>
          <div className="stat-value">{students.length}</div>
          <div className="stat-label">Students in Department</div>
        </div>
        <div className="stat-card">
          <div className="stat-icon" style={{ background: '#dbeafe20', color: '#3b82f6' }}>📚</div>
          <div className="stat-value">{currentUser?.teachingHours || 0}h</div>
          <div className="stat-label">Teaching Hours / Week</div>
        </div>
      </div>

      <div className="card">
        <div className="card-header"><h3>Department Students</h3></div>
        <div className="card-body" style={{ padding: 0 }}>
          <table className="data-table">
            <thead>
              <tr><th>Name</th><th>ID</th><th>Program</th><th>Status</th></tr>
            </thead>
            <tbody>
              {students.map((s) => (
                <tr key={s.id}>
                  <td>
                    <div className="user-cell">
                      <div className="user-avatar">{s.firstName?.[0]}{s.lastName?.[0]}</div>
                      <span>{s.firstName} {s.lastName}</span>
                    </div>
                  </td>
                  <td style={{ fontSize: '0.82rem', fontFamily: 'monospace' }}>{s.id}</td>
                  <td>{s.program || 'N/A'}</td>
                  <td><StatusBadge status={s.identityStatus} /></td>
                </tr>
              ))}
              {students.length === 0 && (
                <tr><td colSpan={4} className="empty-state">No students found</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </Layout>
  );
}
