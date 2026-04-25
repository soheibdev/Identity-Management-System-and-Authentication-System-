import { useState, useEffect } from 'react';
import Layout from '../components/Layout/Layout';
import { getAllUsers, updateUser, changeStatus, deleteUser } from '../services/identityService';
import { ALLOWED_TRANSITIONS, USER_TYPE_LABELS } from '../utils/constants';
import StatusBadge from '../components/Identity/StatusBadge';
import Modal from '../components/common/Modal';
import { useToast } from '../components/common/Toast';

export default function UserManagementPage({ forceView }) {
  const { addToast } = useToast();
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState('');
  const [filterType, setFilterType] = useState(forceView === 'students' ? 'student' : '');
  const [filterStatus, setFilterStatus] = useState('');
  const [selectedUser, setSelectedUser] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const isReadOnly = forceView === 'students';

  const load = () => {
    let all = getAllUsers();
    if (search) {
      const s = search.toLowerCase();
      all = all.filter((u) => u.firstName?.toLowerCase().includes(s) || u.lastName?.toLowerCase().includes(s) || u.email?.toLowerCase().includes(s) || u.id?.toLowerCase().includes(s));
    }
    if (filterType) all = all.filter((u) => u.userType === filterType);
    if (filterStatus) all = all.filter((u) => u.identityStatus === filterStatus);
    setUsers(all);
  };

  useEffect(() => { load(); }, [search, filterType, filterStatus]);

  const handleStatusChange = (userId, newStatus) => {
    try {
      changeStatus(userId, newStatus);
      addToast('Status updated', 'success');
      load();
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  const handleUnlock = (userId) => {
    updateUser(userId, { failedAttempts: 0, lockedUntil: null });
    addToast('Account unlocked', 'success');
    load();
  };

  const handleDelete = (userId) => {
    if (window.confirm('Are you sure you want to delete this user?')) {
      deleteUser(userId);
      addToast('User deleted', 'success');
      setShowModal(false);
      load();
    }
  };

  return (
    <Layout title={isReadOnly ? "Students List" : "User Management"}>
      <div className="search-bar">
        <input className="form-input" placeholder="Search by name, email, or ID..." value={search} onChange={(e) => setSearch(e.target.value)} />
        {!isReadOnly && (
          <select className="form-select" value={filterType} onChange={(e) => setFilterType(e.target.value)}>
            <option value="">All Types</option>
            <option value="student">Student</option>
            <option value="faculty">Faculty</option>
            <option value="staff">Staff</option>
            <option value="admin">Admin</option>
          </select>
        )}
        <select className="form-select" value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)}>
          <option value="">All Statuses</option>
          <option value="pending">Pending</option>
          <option value="active">Active</option>
          <option value="suspended">Suspended</option>
          <option value="inactive">Inactive</option>
          <option value="archived">Archived</option>
        </select>
      </div>

      <div className="card">
        <div className="card-body" style={{ padding: 0 }}>
          <table className="data-table">
            <thead>
              <tr>
                <th>User</th>
                <th>ID</th>
                <th>Type</th>
                <th>Email</th>
                <th>Status</th>
                <th>Auth</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u.id}>
                  <td>
                    <div className="user-cell">
                      <div className="user-avatar">{u.firstName?.[0]}{u.lastName?.[0]}</div>
                      <span style={{ fontWeight: 500 }}>{u.firstName} {u.lastName}</span>
                    </div>
                  </td>
                  <td style={{ fontFamily: 'monospace', fontSize: '0.8rem' }}>{u.id}</td>
                  <td><span className={`badge badge-${u.userType}`}>{USER_TYPE_LABELS[u.userType]}</span></td>
                  <td style={{ fontSize: '0.85rem' }}>{u.email}</td>
                  <td><StatusBadge status={u.identityStatus} /></td>
                  <td>{u.authLevel}</td>
                  <td>
                    <div style={{ display: 'flex', gap: 4 }}>
                      <button className="btn btn-secondary btn-sm" onClick={() => { setSelectedUser(u); setShowModal(true); }}>View</button>
                      {!isReadOnly && u.lockedUntil && new Date(u.lockedUntil) > new Date() && (
                        <button className="btn btn-success btn-sm" onClick={() => handleUnlock(u.id)}>Unlock</button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
              {users.length === 0 && (
                <tr><td colSpan={7} className="empty-state"><div className="empty-icon">👥</div><p>No users found</p></td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <Modal isOpen={showModal} onClose={() => setShowModal(false)} title={selectedUser ? `${selectedUser.firstName} ${selectedUser.lastName}` : ''} footer={
        selectedUser && !isReadOnly && (
          <>
            {(ALLOWED_TRANSITIONS[selectedUser.identityStatus] || []).map((s) => (
              <button key={s} className="btn btn-primary btn-sm" onClick={() => { handleStatusChange(selectedUser.id, s); setShowModal(false); }}>
                → {s.charAt(0).toUpperCase() + s.slice(1)}
              </button>
            ))}
            <button className="btn btn-danger btn-sm" onClick={() => handleDelete(selectedUser.id)}>Delete</button>
          </>
        )
      }>
        {selectedUser && (
          <div className="info-grid">
            <div className="info-item"><div className="info-label">ID</div><div className="info-value">{selectedUser.id}</div></div>
            <div className="info-item"><div className="info-label">Type</div><div className="info-value">{USER_TYPE_LABELS[selectedUser.userType]}</div></div>
            <div className="info-item"><div className="info-label">Email</div><div className="info-value">{selectedUser.email}</div></div>
            <div className="info-item"><div className="info-label">Phone</div><div className="info-value">{selectedUser.phone}</div></div>
            <div className="info-item"><div className="info-label">DOB</div><div className="info-value">{selectedUser.dateOfBirth}</div></div>
            <div className="info-item"><div className="info-label">Nationality</div><div className="info-value">{selectedUser.nationality}</div></div>
            <div className="info-item"><div className="info-label">Status</div><div className="info-value"><StatusBadge status={selectedUser.identityStatus} /></div></div>
            <div className="info-item"><div className="info-label">Auth Level</div><div className="info-value">{selectedUser.authLevel}</div></div>
            <div className="info-item"><div className="info-label">Created</div><div className="info-value">{new Date(selectedUser.createdAt).toLocaleDateString()}</div></div>
            {selectedUser.department && <div className="info-item"><div className="info-label">Department</div><div className="info-value">{selectedUser.department || selectedUser.primaryDepartment}</div></div>}
            {selectedUser.program && <div className="info-item"><div className="info-label">Program</div><div className="info-value">{selectedUser.program}</div></div>}
            {selectedUser.rank && <div className="info-item"><div className="info-label">Rank</div><div className="info-value">{selectedUser.rank}</div></div>}
          </div>
        )}
      </Modal>
    </Layout>
  );
}
