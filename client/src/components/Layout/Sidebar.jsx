import { NavLink, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

export default function Sidebar() {
  const { currentUser, isAdmin, isFaculty } = useAuth();
  const location = useLocation();

  const isActive = (path) => location.pathname === path ? 'nav-link active' : 'nav-link';

  return (
    <aside className="sidebar">
      <div className="sidebar-brand">
        <div className="brand-icon">🎓</div>
        <span>UniIAM</span>
      </div>

      <nav className="sidebar-nav">
        <div className="nav-section">Main</div>
        <NavLink to="/dashboard" className={isActive('/dashboard')}>
          <span className="nav-icon">📊</span> Dashboard
        </NavLink>
        <NavLink to="/profile" className={isActive('/profile')}>
          <span className="nav-icon">👤</span> My Profile
        </NavLink>
        <NavLink to="/security" className={isActive('/security')}>
          <span className="nav-icon">🔐</span> Security
        </NavLink>

        {(isAdmin || isFaculty) && (
          <>
            <div className="nav-section">Management</div>
            <NavLink to="/users" className={isActive('/users')}>
              <span className="nav-icon">👥</span> User Management
            </NavLink>
            <NavLink to="/search" className={isActive('/search')}>
              <span className="nav-icon">🔍</span> Search Users
            </NavLink>
            {isAdmin && (
              <NavLink to="/create-user" className={isActive('/create-user')}>
                <span className="nav-icon">➕</span> Create User
              </NavLink>
            )}
          </>
        )}

        {isAdmin && (
          <>
            <div className="nav-section">Administration</div>
            <NavLink to="/audit" className={isActive('/audit')}>
              <span className="nav-icon">📋</span> Audit Logs
            </NavLink>
          </>
        )}
      </nav>

      <div className="sidebar-footer">
        <div style={{ fontSize: '0.8rem', color: 'var(--gray-400)' }}>
          Signed in as
        </div>
        <div style={{ fontSize: '0.9rem', fontWeight: 600, color: '#fff', marginTop: 2 }}>
          {currentUser?.firstName} {currentUser?.lastName}
        </div>
        <div style={{ fontSize: '0.75rem', color: 'var(--gray-400)', marginTop: 2 }}>
          {currentUser?.userType?.toUpperCase()} • L{currentUser?.authLevel}
        </div>
      </div>
    </aside>
  );
}
