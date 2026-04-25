// ============================
// passwordPolicy.js — Password strength & history
// ============================

/**
 * Validate password against policy:
 * - Min 8 chars
 * - Must include at least 3 of: uppercase, lowercase, numbers, symbols
 */
export function validatePassword(password) {
  const errors = [];

  if (!password || password.length < 8) {
    errors.push('Password must be at least 8 characters');
  }

  let categoryCount = 0;
  if (/[A-Z]/.test(password)) categoryCount++;
  if (/[a-z]/.test(password)) categoryCount++;
  if (/[0-9]/.test(password)) categoryCount++;
  if (/[^A-Za-z0-9]/.test(password)) categoryCount++;

  if (categoryCount < 3) {
    errors.push('Password must include at least 3 of: uppercase, lowercase, numbers, symbols');
  }

  return errors;
}

/**
 * Get password strength score 0-4
 */
export function getPasswordStrength(password) {
  if (!password) return 0;
  let score = 0;
  if (password.length >= 8) score++;
  if (password.length >= 12) score++;
  if (/[A-Z]/.test(password) && /[a-z]/.test(password)) score++;
  if (/[0-9]/.test(password)) score++;
  if (/[^A-Za-z0-9]/.test(password)) score++;
  return Math.min(score, 4);
}

export function getStrengthLabel(score) {
  const labels = ['Very Weak', 'Weak', 'Fair', 'Strong', 'Very Strong'];
  return labels[score] || 'Very Weak';
}

export function getStrengthColor(score) {
  const colors = ['#ef4444', '#f97316', '#f59e0b', '#22c55e', '#10b981'];
  return colors[score] || colors[0];
}

/**
 * Check if password was used in last 5 passwords
 * @param {string} newPassword - plain text
 * @param {string[]} history - array of previous password hashes (we compare plain for simplicity in frontend)
 */
export function isPasswordReused(newPassword, history = []) {
  // In a real app, we'd compare hashes on the server.
  // For this frontend-based system, we store plain comparisons
  return history.slice(-5).includes(newPassword);
}
