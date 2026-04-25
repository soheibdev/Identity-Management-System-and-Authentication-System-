import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../components/common/Toast';
import { getAllUsers, getUserByEmail, updateUser } from '../services/identityService';
import { login as apiLogin, sendOTP, verifyOTP } from '../services/authService';
import { logEvent } from '../services/auditService';
import LoginForm from '../components/Auth/LoginForm';
import OTPInput from '../components/Auth/OTPInput';
import SecurityQuestions from '../components/Auth/SecurityQuestions';
import FirstLoginFlow from '../components/Auth/FirstLoginFlow';
import ForgotPasswordFlow from '../components/Auth/ForgotPasswordFlow';

export default function LoginPage() {
  const { loginUser } = useAuth();
  const { addToast } = useToast();
  const navigate = useNavigate();

  const [step, setStep] = useState('credentials'); // credentials | otp | security | setup_first_login | forgot_password
  const [loading, setLoading] = useState(false);
  const [pendingUser, setPendingUser] = useState(null);
  const [loginPassword, setLoginPassword] = useState('');
  const [error, setError] = useState('');

    const handleCredentials = async (data) => {
    if (data.type === 'forgot_password') {
      setStep('forgot_password');
      setError('');
      return;
    }
    const { email, password } = data;
    setLoading(true);
    setError('');
    setLoginPassword(password);
    try {
      const users = getAllUsers();
      const res = await apiLogin(email, password, users);

      if (res.locked) {
        setError(`Account locked. Try again after ${res.lockMinutes} minutes.`);
        logEvent({ userId: res.userId, action: 'login', success: false, failureReason: 'Account locked' });
        setLoading(false);
        return;
      }

      if (res.requireMFA) {
        setPendingUser({ ...res.user, isFirstLogin: res.isFirstLogin });
        // Reset failed attempts on successful password
        updateUser(res.user.id, { failedAttempts: 0 });

        if (res.mfaLevel >= 2) {
          // Send OTP
          try {
            const otpRes = await sendOTP(res.user.email);
            if (otpRes.demo_otp) {
              addToast(`[Demo Mode] OTP is: ${otpRes.demo_otp}`, 'warning');
            } else {
              addToast('OTP sent to your email', 'info');
            }
          } catch {
            addToast('Could not send OTP. Enter any 6 digits for demo.', 'warning');
          }
          setStep('otp');
        }
        setLoading(false);
        return;
      }

      // If L1 user and first login
      if (res.isFirstLogin) {
        setPendingUser({ ...res.user, isFirstLogin: res.isFirstLogin });
        setStep('setup_first_login');
        setLoading(false);
        return;
      }

      // Direct login (L1)
      loginUser(res.user, res.token);
      logEvent({ userId: res.user.id, action: 'login', success: true, mfaUsed: 'none' });
      addToast('Welcome back!', 'success');
      navigate('/dashboard');
    } catch (err) {
      const msg = err.response?.data?.error || 'Login failed';
      setError(msg);
      const user = getUserByEmail(email);
      if (user) {
        const attempts = (user.failedAttempts || 0) + 1;
        const updates = { failedAttempts: attempts };
        if (attempts >= 5) {
          updates.lockedUntil = new Date(Date.now() + 30 * 60 * 1000).toISOString();
          setError('Account locked for 30 minutes after 5 failed attempts');
        }
        updateUser(user.id, updates);
        logEvent({ userId: user.id, action: 'login', success: false, failureReason: msg });
      }
    }
    setLoading(false);
  };

  const handleOTP = async (code) => {
    setLoading(true);
    try {
      await verifyOTP(pendingUser.email, code);
      logEvent({ userId: pendingUser.id, action: 'mfa_otp', success: true, mfaUsed: 'otp' });

      if (pendingUser.isFirstLogin) {
        setStep('setup_first_login');
      } else if (pendingUser.authLevel === 'L4' || pendingUser.authLevel === 4) {
        setStep('security');
      } else {
        // L2 complete
        const users = getAllUsers();
        const res = await apiLogin(pendingUser.email, loginPassword, users);
        loginUser(pendingUser, res.token || 'mfa-verified');
        addToast('Authentication successful!', 'success');
        navigate('/dashboard');
      }
    } catch (err) {
      const msg = err.response?.data?.error || 'Invalid OTP code';
      addToast(msg, 'error');
      logEvent({ userId: pendingUser.id, action: 'mfa_otp', success: false, failureReason: msg });
    }
    setLoading(false);
  };

  const handleSecurityAnswers = async (answers) => {
    setLoading(true);
    const stored = pendingUser.mfa?.securityQuestions || pendingUser.securityQuestions || [];
    const valid = answers.every((a, i) => {
      const s = stored[i];
      return s && a.answer.toLowerCase().trim() === s.answer.toLowerCase().trim();
    });

    if (valid) {
      loginUser(pendingUser, 'mfa-verified-full');
      logEvent({ userId: pendingUser.id, action: 'mfa_security', success: true, mfaUsed: 'security_questions' });
      addToast('Authentication successful!', 'success');
      navigate('/dashboard');
    } else {
      addToast('Incorrect security answers', 'error');
      logEvent({ userId: pendingUser.id, action: 'mfa_security', success: false, failureReason: 'Wrong answers' });
    }
    setLoading(false);
  };

  const handleResendOTP = async () => {
    try {
      const otpRes = await sendOTP(pendingUser.email);
      if (otpRes.demo_otp) {
        addToast(`[Demo Mode] OTP is: ${otpRes.demo_otp}`, 'warning');
      } else {
        addToast('OTP resent', 'info');
      }
    } catch {
      addToast('Could not resend OTP', 'error');
    }
  };

  const handleFirstLoginComplete = async (updatedUser, plainTextPassword) => {
    try {
      const users = getAllUsers();
      // We need to fetch the real token now that they changed password
      // updatedUser.password is hashed, so we pass the plainTextPassword to apiLogin
      const res = await apiLogin(updatedUser.email, plainTextPassword || updatedUser.password, users);
      loginUser(updatedUser, res.token || 'mfa-verified');
      addToast('Setup complete! Welcome to your dashboard.', 'success');
      navigate('/dashboard');
    } catch (err) {
      console.error('Error logging in after setup:', err);
      addToast('Error logging in after setup', 'error');
    }
  };

  return (
    <div className="login-page">
      <div className="login-card">
        <div className="login-logo">
          <div className="logo-icon">🎓</div>
          <h1>UniIAM</h1>
          <p>University Identity & Access Management</p>
        </div>

        {error && (
          <div style={{ padding: '10px 14px', background: '#fee2e2', color: '#991b1b', borderRadius: 8, marginBottom: 16, fontSize: '0.88rem' }}>
            {error}
          </div>
        )}

        {step === 'credentials' && (
          <LoginForm onSubmit={handleCredentials} loading={loading} />
        )}

        {step === 'otp' && (
          <div>
            <h3 style={{ textAlign: 'center', marginBottom: 4 }}>📱 OTP Verification</h3>
            <OTPInput onComplete={handleOTP} onResend={handleResendOTP} loading={loading} />
          </div>
        )}


        {step === 'security' && (
          <div>
            <h3 style={{ textAlign: 'center', marginBottom: 4 }}>❓ Security Questions</h3>
            <SecurityQuestions mode="verify" questions={pendingUser?.mfa?.securityQuestions || pendingUser?.securityQuestions} onSubmit={handleSecurityAnswers} loading={loading} />
          </div>
        )}

        {step === 'setup_first_login' && (
          <FirstLoginFlow user={pendingUser} onComplete={handleFirstLoginComplete} />
        )}

        {step === 'forgot_password' && (
          <ForgotPasswordFlow 
            onComplete={() => setStep('credentials')} 
            onCancel={() => { setStep('credentials'); setError(''); }} 
          />
        )}

        <div style={{ textAlign: 'center', marginTop: 20, fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
          {step !== 'credentials' && step !== 'setup_first_login' && step !== 'forgot_password' && (
            <button className="btn btn-outline btn-sm" onClick={() => { setStep('credentials'); setError(''); }}>
              ← Back to Login
            </button>
          )}
        </div>

        <div style={{ textAlign: 'center', marginTop: 20, fontSize: '0.78rem', color: 'var(--gray-400)' }}>
          Default admin: mohamed.laaraf@etu.univ-batna2.dz / Admin@1234
        </div>
      </div>
    </div>
  );
}
