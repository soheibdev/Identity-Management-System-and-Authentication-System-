import { useState } from 'react';
import Layout from '../components/Layout/Layout';
import { useAuth } from '../context/AuthContext';
import { updateUser } from '../services/identityService';
import { useToast } from '../components/common/Toast';
import { validatePassword, isPasswordReused } from '../utils/passwordPolicy';
import PasswordStrength from '../components/common/PasswordStrength';
import SecurityQuestions from '../components/Auth/SecurityQuestions';
import { getLoginHistory } from '../services/auditService';
import { MAX_AUTH_LEVELS } from '../utils/constants';

export default function SecurityPage() {
  const { currentUser, refreshUser } = useAuth();
  const { addToast } = useToast();

  const [tab, setTab] = useState('password');
  const [oldPwd, setOldPwd] = useState('');
  const [newPwd, setNewPwd] = useState('');
  const [confirmPwd, setConfirmPwd] = useState('');
  const [pwdErrors, setPwdErrors] = useState([]);


  const loginHistory = getLoginHistory(currentUser?.id).slice(0, 20);

  const handleChangePassword = (e) => {
    e.preventDefault();
    const errors = [];
    if (oldPwd !== currentUser.password) errors.push('Current password is incorrect');
    const valErrs = validatePassword(newPwd);
    errors.push(...valErrs);
    if (newPwd !== confirmPwd) errors.push('Passwords do not match');
    if (isPasswordReused(newPwd, currentUser.passwordHistory || [])) errors.push('Cannot reuse last 5 passwords');

    if (errors.length) { setPwdErrors(errors); return; }

    const history = [...(currentUser.passwordHistory || []), currentUser.password].slice(-5);
    updateUser(currentUser.id, { password: newPwd, passwordHistory: history, isFirstLogin: false });
    refreshUser();
    setOldPwd(''); setNewPwd(''); setConfirmPwd('');
    setPwdErrors([]);
    addToast('Password changed successfully', 'success');
  };


  const handleSecurityQuestions = (answers) => {
    updateUser(currentUser.id, { securityQuestions: answers, authLevel: Math.max(currentUser.authLevel, 4) });
    refreshUser();
    addToast('Security questions saved', 'success');
  };

  const maxLevel = MAX_AUTH_LEVELS[currentUser?.userType] || 2;

  return (
    <Layout title="Security Settings">
      <div className="tabs">
        <button className={`tab-btn ${tab === 'password' ? 'active' : ''}`} onClick={() => setTab('password')}>🔑 Password</button>
        {maxLevel >= 2 && <button className={`tab-btn ${tab === 'otp' ? 'active' : ''}`} onClick={() => setTab('otp')}>📱 OTP</button>}
        {maxLevel >= 4 && <button className={`tab-btn ${tab === 'security' ? 'active' : ''}`} onClick={() => setTab('security')}>❓ Security Questions</button>}
        <button className={`tab-btn ${tab === 'history' ? 'active' : ''}`} onClick={() => setTab('history')}>📋 Login History</button>
      </div>

      {tab === 'password' && (
        <div className="card">
          <div className="card-header"><h3>Change Password</h3></div>
          <div className="card-body" style={{ maxWidth: 480 }}>
            {pwdErrors.length > 0 && (
              <div style={{ padding: '10px 14px', background: '#fee2e2', color: '#991b1b', borderRadius: 8, marginBottom: 16, fontSize: '0.85rem' }}>
                {pwdErrors.map((e, i) => <div key={i}>• {e}</div>)}
              </div>
            )}
            <form onSubmit={handleChangePassword}>
              <div className="form-group">
                <label className="form-label">Current Password</label>
                <input type="password" className="form-input" value={oldPwd} onChange={(e) => setOldPwd(e.target.value)} required />
              </div>
              <div className="form-group">
                <label className="form-label">New Password</label>
                <input type="password" className="form-input" value={newPwd} onChange={(e) => setNewPwd(e.target.value)} required />
                <PasswordStrength password={newPwd} />
                <div className="form-hint">Min 8 chars, must include 3 of: uppercase, lowercase, numbers, symbols</div>
              </div>
              <div className="form-group">
                <label className="form-label">Confirm New Password</label>
                <input type="password" className="form-input" value={confirmPwd} onChange={(e) => setConfirmPwd(e.target.value)} required />
              </div>
              <button type="submit" className="btn btn-primary">Update Password</button>
            </form>
          </div>
        </div>
      )}

      {tab === 'otp' && (
        <div className="card">
          <div className="card-header"><h3>SMS/WhatsApp OTP</h3></div>
          <div className="card-body">
            <p style={{ color: 'var(--text-secondary)', marginBottom: 16 }}>
              OTP is {currentUser.authLevel >= 2 ? 'enabled' : 'not enabled'} for your account.
              Phone: {currentUser.phone}
            </p>
            <p style={{ fontSize: '0.85rem' }}>OTP settings are managed at the authentication level. Contact an administrator to change your auth level.</p>
          </div>
        </div>
      )}


      {tab === 'security' && (
        <div className="card">
          <div className="card-header"><h3>Security Questions</h3></div>
          <div className="card-body" style={{ maxWidth: 500 }}>
            {currentUser.securityQuestions?.length > 0 ? (
              <div>
                <div style={{ textAlign: 'center', marginBottom: 20 }}>
                  <div style={{ fontSize: '3rem' }}>✅</div>
                  <p style={{ fontWeight: 600 }}>Security questions are set</p>
                </div>
                <SecurityQuestions mode="setup" onSubmit={handleSecurityQuestions} />
                <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: 8 }}>Submit new answers to update your security questions.</p>
              </div>
            ) : (
              <SecurityQuestions mode="setup" onSubmit={handleSecurityQuestions} />
            )}
          </div>
        </div>
      )}

      {tab === 'history' && (
        <div className="card">
          <div className="card-header"><h3>Login History</h3></div>
          <div className="card-body" style={{ padding: 0 }}>
            <table className="data-table">
              <thead><tr><th>Date & Time</th><th>Status</th><th>MFA Used</th><th>Reason</th></tr></thead>
              <tbody>
                {loginHistory.map((l) => (
                  <tr key={l.id}>
                    <td style={{ fontSize: '0.85rem' }}>{new Date(l.timestamp).toLocaleString()}</td>
                    <td><span className={`badge ${l.success ? 'badge-active' : 'badge-suspended'}`}>{l.success ? 'Success' : 'Failed'}</span></td>
                    <td>{l.mfaUsed || '—'}</td>
                    <td style={{ fontSize: '0.82rem' }}>{l.failureReason || '—'}</td>
                  </tr>
                ))}
                {loginHistory.length === 0 && <tr><td colSpan={4} style={{ textAlign: 'center', padding: 24, color: 'var(--text-secondary)' }}>No login history</td></tr>}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </Layout>
  );
}
