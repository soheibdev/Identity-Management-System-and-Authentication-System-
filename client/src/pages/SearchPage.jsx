import { useState } from 'react';
import Layout from '../components/Layout/Layout';
import { getUsers } from '../services/identityService';
import { DEPARTMENTS, USER_TYPE_LABELS } from '../utils/constants';
import StatusBadge from '../components/Identity/StatusBadge';

export default function SearchPage() {
  const [search, setSearch] = useState('');
  const [filterType, setFilterType] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [filterDept, setFilterDept] = useState('');
  const [filterYear, setFilterYear] = useState('');
  const [results, setResults] = useState([]);
  const [searched, setSearched] = useState(false);

  const handleSearch = () => {
    const filters = {};
    if (search) filters.search = search;
    if (filterType) filters.userType = filterType;
    if (filterStatus) filters.identityStatus = filterStatus;
    if (filterDept) filters.department = filterDept;
    if (filterYear) filters.year = filterYear;
    setResults(getUsers(filters));
    setSearched(true);
  };

  return (
    <Layout title="Search Users">
      <div className="card" style={{ marginBottom: 24 }}>
        <div className="card-body">
          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Search</label>
              <input className="form-input" placeholder="Name, email, or ID..." value={search} onChange={(e) => setSearch(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && handleSearch()} />
            </div>
            <div className="form-group">
              <label className="form-label">User Type</label>
              <select className="form-select" value={filterType} onChange={(e) => setFilterType(e.target.value)}>
                <option value="">All</option>
                <option value="student">Student</option>
                <option value="faculty">Faculty</option>
                <option value="staff">Staff</option>
              </select>
            </div>
          </div>
          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Status</label>
              <select className="form-select" value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)}>
                <option value="">All</option>
                <option value="pending">Pending</option>
                <option value="active">Active</option>
                <option value="suspended">Suspended</option>
                <option value="inactive">Inactive</option>
                <option value="archived">Archived</option>
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Department</label>
              <select className="form-select" value={filterDept} onChange={(e) => setFilterDept(e.target.value)}>
                <option value="">All</option>
                {DEPARTMENTS.map((d) => <option key={d} value={d}>{d}</option>)}
              </select>
            </div>
          </div>
          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Year</label>
              <input type="text" className="form-input" placeholder="e.g., 2024" value={filterYear} onChange={(e) => setFilterYear(e.target.value)} />
            </div>
            <div className="form-group" style={{ display: 'flex', alignItems: 'flex-end' }}>
              <button className="btn btn-primary" onClick={handleSearch}>🔍 Search</button>
            </div>
          </div>
        </div>
      </div>

      {searched && (
        <div className="card">
          <div className="card-header">
            <h3>Results ({results.length})</h3>
          </div>
          <div className="card-body" style={{ padding: 0 }}>
            <table className="data-table">
              <thead>
                <tr><th>User</th><th>ID</th><th>Type</th><th>Email</th><th>Department</th><th>Status</th></tr>
              </thead>
              <tbody>
                {results.map((u) => (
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
                    <td>{u.department || u.primaryDepartment || '—'}</td>
                    <td><StatusBadge status={u.identityStatus} /></td>
                  </tr>
                ))}
                {results.length === 0 && <tr><td colSpan={6} className="empty-state"><div className="empty-icon">🔍</div><p>No results found</p></td></tr>}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </Layout>
  );
}
