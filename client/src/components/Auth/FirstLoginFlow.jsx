import { useState, useEffect } from 'react';
import { validatePassword } from '../../utils/passwordPolicy';
import { hashPassword, checkPasswordHistory } from '../../services/authService';
import { updateUser, getAllUsers } from '../../services/identityService';
import PasswordStrength from '../common/PasswordStrength';
import SecurityQuestions from './SecurityQuestions';

export default function FirstLoginFlow({ user, onComplete }) {
  const [step, setStep] = useState('password'); // password | security
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Password state
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  
  // Security Questions state
  const [securityData, setSecurityData] = useState(null);

  // Determine needed steps based on authLevel
  const levelVal = typeof user.authLevel === 'string' 
    ? parseInt(user.authLevel.replace('L', ''), 10) 
    : (user.authLevel || 1);

  const needsSecurity = levelVal >= 4;

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    setError('');
    
    if (newPassword !== confirmPassword) {
      return setError('Passwords do not match');
    }

    const errs = validatePassword(newPassword);
    if (errs.length > 0) {
      return setError(errs[0]);
    }

    setLoading(true);
    try {
      const { reused } = await checkPasswordHistory(newPassword, user.passwordHistory || []);
      if (reused) {
        setLoading(false);
        return setError('You cannot reuse any of your last 5 passwords');
      }

      // If we need security, move there, else finish
      if (needsSecurity) {
        setStep('security');
      } else {
        await finishSetup();
      }
    } catch (err) {
      setError('An error occurred while checking password. Try again.');
    }
    setLoading(false);
  };

  const handleSecuritySubmit = async (questions) => {
    setSecurityData(questions);
    await finishSetup(questions);
  };

  const finishSetup = async (finalSecurityData = securityData) => {
    setLoading(true);
    try {
      // Hash new password
      const hashData = await hashPassword(newPassword);
      
      const newHistory = [...(user.passwordHistory || []), hashData.hash].slice(-5);
      
      const updates = {
        isFirstLogin: false,
        password: hashData.hash,
        passwordHistory: newHistory,
        mfa: {
          ...user.mfa,
        }
      };
      
      if (needsSecurity && finalSecurityData) {
        updates.mfa.securityQuestions = finalSecurityData;
      }

      const updatedUser = updateUser(user.id, updates);
      
      onComplete(updatedUser, newPassword);
    } catch (err) {
      setError('Failed to finalize setup. Try again.');
    }
    setLoading(false);
  };

  return (
    <div className="first-login-flow">
      <h3 style={{ textAlign: 'center', marginBottom: 16 }}>🚀 Welcome to UniIAM!</h3>
      <p style={{ textAlign: 'center', color: 'var(--text-secondary)', marginBottom: 24, fontSize: '0.9rem' }}>
        Please complete the initial setup to secure your account.
      </p>

      {error && (
        <div style={{ padding: '10px 14px', background: '#fee2e2', color: '#991b1b', borderRadius: 8, marginBottom: 16, fontSize: '0.88rem' }}>
          {error}
        </div>
      )}

      {step === 'password' && (
        <form onSubmit={handlePasswordSubmit}>
          <div className="form-group">
            <label className="form-label">New Password</label>
            <input 
              type="password" 
              className="form-input" 
              value={newPassword} 
              onChange={(e) => setNewPassword(e.target.value)} 
              required 
            />
            <PasswordStrength password={newPassword} />
          </div>
          <div className="form-group">
            <label className="form-label">Confirm New Password</label>
            <input 
              type="password" 
              className="form-input" 
              value={confirmPassword} 
              onChange={(e) => setConfirmPassword(e.target.value)} 
              required 
            />
          </div>
          <button type="submit" className="btn btn-primary" style={{ width: '100%', justifyContent: 'center', marginTop: 16 }} disabled={loading}>
            {loading ? 'Processing...' : 'Change Password & Continue'}
          </button>
        </form>
      )}


      {step === 'security' && (
        <div>
          <h4 style={{ marginBottom: 12, textAlign: 'center' }}>Set Security Questions</h4>
          <SecurityQuestions mode="setup" onSubmit={handleSecuritySubmit} loading={loading} />
        </div>
      )}
    </div>
  );
}
