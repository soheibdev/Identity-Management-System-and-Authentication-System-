// ============================
// authService.js — API calls to Express backend
// ============================
import axios from 'axios';
import { API_URL } from '../utils/constants';

const api = axios.create({
  baseURL: API_URL,
  headers: { 'Content-Type': 'application/json' },
});

// Attach JWT token to requests
api.interceptors.request.use((config) => {
  const session = sessionStorage.getItem('iam_current_session');
  if (session) {
    const { token } = JSON.parse(session);
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
  }
  return config;
});

/**
 * Login with email + password
 */
export async function login(email, password, users) {
  const res = await api.post('/auth/login', { email, password, users });
  return res.data;
}

/**
 * Send OTP to email via NodeMailer
 */
export async function sendOTP(email) {
  const res = await api.post('/otp/send-otp', { email });
  return res.data;
}

/**
 * Verify OTP code
 */
export async function verifyOTP(email, code) {
  const res = await api.post('/otp/verify-otp', { email, code });
  return res.data;
}

/**
 * Hash a password using backend
 */
export async function hashPassword(password) {
  const res = await api.post('/auth/hash-password', { password });
  return res.data;
}

/**
 * Check if password was reused
 */
export async function checkPasswordHistory(password, history) {
  const res = await api.post('/auth/check-password-history', { password, history });
  return res.data;
}

/**
 * Forgot password - request OTP
 */
export async function forgotPassword(email, users) {
  const res = await api.post('/otp/forgot-password', { email, users });
  return res.data;
}

/**
 * Verify reset OTP
 */
export async function verifyResetOTP(email, otp) {
  const res = await api.post('/otp/verify-reset-otp', { email, otp });
  return res.data;
}

/**
 * Reset password (hash and clear OTP)
 */
export async function resetPasswordAPI(email, newPassword) {
  const res = await api.post('/otp/reset-password', { email, newPassword });
  return res.data;
}

export default api;
