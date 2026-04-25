import { useState } from 'react';
import Layout from '../components/Layout/Layout';
import { useAuth } from '../context/AuthContext';
import { updateUser } from '../services/identityService';
import { useToast } from '../components/common/Toast';
import StatusBadge from '../components/Identity/StatusBadge';
import { USER_TYPE_LABELS } from '../utils/constants';

export default function ProfilePage() {
  const { currentUser, refreshUser } = useAuth();
  const { addToast } = useToast();
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({});

  const startEdit = () => {
    setForm({ phone: currentUser.phone, placeOfBirth: currentUser.placeOfBirth, nationality: currentUser.nationality });
    setEditing(true);
  };

  const saveEdit = () => {
    try {
      updateUser(currentUser.id, form);
      refreshUser();
      setEditing(false);
      addToast('Profile updated', 'success');
    } catch (e) {
      addToast(e.message, 'error');
    }
  };

  if (!currentUser) return null;

  return (
    <Layout title="My Profile">
      <div className="profile-header">
        <div className="profile-avatar">{currentUser.firstName?.[0]}{currentUser.lastName?.[0]}</div>
        <div className="profile-info">
          <h1>{currentUser.firstName} {currentUser.lastName}</h1>
          <p>{USER_TYPE_LABELS[currentUser.userType]} • {currentUser.id}</p>
          <div style={{ marginTop: 8, display: 'flex', gap: 8 }}>
            <StatusBadge status={currentUser.identityStatus} />
            <span className="badge badge-admin">L{currentUser.authLevel} Security</span>
          </div>
        </div>
      </div>

      <div className="card" style={{ marginBottom: 24 }}>
        <div className="card-header">
          <h3>Personal Information</h3>
          {!editing && <button className="btn btn-secondary btn-sm" onClick={startEdit}>Edit</button>}
        </div>
        <div className="card-body">
          <div className="info-grid">
            <div className="info-item"><div className="info-label">First Name</div><div className="info-value">{currentUser.firstName}</div></div>
            <div className="info-item"><div className="info-label">Last Name</div><div className="info-value">{currentUser.lastName}</div></div>
            <div className="info-item"><div className="info-label">Email</div><div className="info-value">{currentUser.email}</div></div>
            <div className="info-item">
              <div className="info-label">Phone</div>
              {editing ? <input className="form-input" value={form.phone || ''} onChange={(e) => setForm({ ...form, phone: e.target.value })} /> : <div className="info-value">{currentUser.phone}</div>}
            </div>
            <div className="info-item"><div className="info-label">Date of Birth</div><div className="info-value">{currentUser.dateOfBirth}</div></div>
            <div className="info-item">
              <div className="info-label">Place of Birth</div>
              {editing ? <input className="form-input" value={form.placeOfBirth || ''} onChange={(e) => setForm({ ...form, placeOfBirth: e.target.value })} /> : <div className="info-value">{currentUser.placeOfBirth}</div>}
            </div>
            <div className="info-item">
              <div className="info-label">Nationality</div>
              {editing ? <input className="form-input" value={form.nationality || ''} onChange={(e) => setForm({ ...form, nationality: e.target.value })} /> : <div className="info-value">{currentUser.nationality}</div>}
            </div>
            <div className="info-item"><div className="info-label">Gender</div><div className="info-value">{currentUser.gender}</div></div>
          </div>
          {editing && (
            <div style={{ marginTop: 16, display: 'flex', gap: 8 }}>
              <button className="btn btn-primary" onClick={saveEdit}>Save Changes</button>
              <button className="btn btn-secondary" onClick={() => setEditing(false)}>Cancel</button>
            </div>
          )}
        </div>
      </div>

      {currentUser.modificationHistory?.length > 0 && (
        <div className="card">
          <div className="card-header"><h3>Modification History</h3></div>
          <div className="card-body" style={{ padding: 0 }}>
            <table className="data-table">
              <thead><tr><th>Date</th><th>Action</th><th>Details</th></tr></thead>
              <tbody>
                {currentUser.modificationHistory.slice().reverse().map((h, i) => (
                  <tr key={i}>
                    <td style={{ fontSize: '0.82rem' }}>{new Date(h.timestamp).toLocaleString()}</td>
                    <td>{h.action}</td>
                    <td style={{ fontSize: '0.82rem' }}>{h.details}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </Layout>
  );
}
