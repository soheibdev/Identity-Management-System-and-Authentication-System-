import { useState } from 'react';
import OTPInput from './OTPInput';
import PasswordStrength from '../common/PasswordStrength';
import { forgotPassword, verifyResetOTP, resetPasswordAPI, checkPasswordHistory } from '../../services/authService';
import { getUserByEmail, getAllUsers, updateUser } from '../../services/identityService';
import { validatePassword } from '../../utils/passwordPolicy';
import { useToast } from '../common/Toast';

export default function ForgotPasswordFlow({ onComplete, onCancel }) {
  const [step, setStep] = useState('email'); // email | otp | new_password
  const [email, setEmail] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const { addToast } = useToast();

  const handleEmailSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const users = getAllUsers();
      const res = await forgotPassword(email, users);
      if (res.demo_otp) {
        addToast(`[Demo Mode] OTP is: ${res.demo_otp}`, 'warning');
      } else {
        addToast('Reset OTP sent to your email', 'info');
      }
      setStep('otp');
    } catch (err) {
      addToast(err.response?.data?.error || 'Failed to request password reset', 'error');
    }
    setLoading(false);
  };

  const handleOTPComplete = async (code) => {
    setLoading(true);
    try {
      await verifyResetOTP(email, code);
      addToast('OTP verified', 'success');
      setStep('new_password');
    } catch (err) {
      addToast(err.response?.data?.error || 'Invalid OTP', 'error');
    }
    setLoading(false);
  };

  const handleResendOTP = async () => {
    try {
      const users = getAllUsers();
      const res = await forgotPassword(email, users);
      if (res.demo_otp) {
        addToast(`[Demo Mode] OTP is: ${res.demo_otp}`, 'warning');
      } else {
        addToast('Reset OTP resent', 'info');
      }
    } catch (err) {
      addToast('Failed to resend OTP', 'error');
    }
  };

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    
    // Validate policy
    const policyErrors = validatePassword(newPassword);
    if (policyErrors.length > 0) {
      addToast(policyErrors[0], 'error');
      return;
    }

    setLoading(true);
    try {
      const user = getUserByEmail(email);
      if (!user) throw new Error('User not found');

      // Check history
      const historyRes = await checkPasswordHistory(newPassword, user.passwordHistory || []);
      if (historyRes.reused) {
        addToast('You cannot reuse any of your last 5 passwords', 'error');
        setLoading(false);
        return;
      }

      // Hash and complete
      const resetRes = await resetPasswordAPI(email, newPassword);
      
      const updatedHistory = [resetRes.hash, ...(user.passwordHistory || [])].slice(0, 5);
      
      updateUser(user.id, {
        password: resetRes.hash,
        passwordHistory: updatedHistory,
        isFirstLogin: false,
        failedAttempts: 0,
        lockedUntil: null
      });

      addToast('Password reset successfully! You can now log in.', 'success');
      onComplete();
    } catch (err) {
      addToast(err.message || err.response?.data?.error || 'Failed to reset password', 'error');
    }
    setLoading(false);
  };

  return (
    <div className="forgot-password-flow">
      {step === 'email' && (
        <form onSubmit={handleEmailSubmit}>
          <h3 style={{ textAlign: 'center', marginBottom: 16 }}>Reset Password</h3>
          <p style={{ textAlign: 'center', fontSize: '0.9rem', color: 'var(--text-secondary)', marginBottom: 20 }}>
            Enter your email to receive a password reset code.
          </p>
          <div className="form-group">
            <label className="form-label">Email Address</label>
            <input
              type="email"
              className="form-input"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              autoFocus
            />
          </div>
          <button type="submit" className="btn btn-primary btn-lg" style={{ width: '100%', justifyContent: 'center' }} disabled={loading}>
            {loading ? 'Sending...' : 'Send OTP'}
          </button>
          <div style={{ textAlign: 'center', marginTop: 16 }}>
            <button type="button" className="btn-link" style={{ background: 'none', border: 'none', color: 'var(--primary)', cursor: 'pointer', fontSize: '0.9rem' }} onClick={onCancel}>Back to Login</button>
          </div>
        </form>
      )}

      {step === 'otp' && (
        <div>
          <h3 style={{ textAlign: 'center', marginBottom: 4 }}>Verify Email</h3>
          <p style={{ textAlign: 'center', fontSize: '0.9rem', color: 'var(--text-secondary)', marginBottom: 20 }}>
            Enter the 6-digit code sent to your email.
          </p>
          <OTPInput onComplete={handleOTPComplete} onResend={handleResendOTP} loading={loading} />
          <div style={{ textAlign: 'center', marginTop: 16 }}>
            <button type="button" className="btn-link" style={{ background: 'none', border: 'none', color: 'var(--primary)', cursor: 'pointer', fontSize: '0.9rem' }} onClick={onCancel}>Cancel</button>
          </div>
        </div>
      )}

      {step === 'new_password' && (
        <form onSubmit={handlePasswordSubmit}>
          <h3 style={{ textAlign: 'center', marginBottom: 16 }}>Set New Password</h3>
          <div className="form-group">
            <label className="form-label">New Password</label>
            <input
              type="password"
              className="form-input"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              required
              autoFocus
            />
            <PasswordStrength password={newPassword} />
          </div>
          <button type="submit" className="btn btn-primary btn-lg" style={{ width: '100%', justifyContent: 'center' }} disabled={loading}>
            {loading ? 'Updating...' : 'Reset Password'}
          </button>
        </form>
      )}
    </div>
  );
}
