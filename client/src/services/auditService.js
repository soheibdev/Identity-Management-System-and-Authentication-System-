// ============================
// auditService.js — Audit logging in LocalStorage
// ============================
import { LS_KEYS } from '../utils/constants';

function loadLogs() {
  try {
    const raw = localStorage.getItem(LS_KEYS.AUDIT_LOGS);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveLogs(logs) {
  // Keep last 1000 logs to avoid storage overflow
  const trimmed = logs.slice(-1000);
  localStorage.setItem(LS_KEYS.AUDIT_LOGS, JSON.stringify(trimmed));
}

/**
 * Log an audit event
 */
export function logEvent({
  userId = null,
  action = 'unknown',
  success = true,
  ipAddress = 'N/A',
  mfaUsed = null,
  failureReason = null,
  details = '',
}) {
  const logs = loadLogs();
  logs.push({
    id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
    timestamp: new Date().toISOString(),
    userId,
    action,
    success,
    ipAddress,
    mfaUsed,
    failureReason,
    details,
  });
  saveLogs(logs);
}

/**
 * Get all logs with optional filters
 */
export function getLogs(filters = {}) {
  let logs = loadLogs();

  if (filters.userId) {
    logs = logs.filter((l) => l.userId === filters.userId);
  }

  if (filters.action) {
    logs = logs.filter((l) => l.action === filters.action);
  }

  if (filters.success !== undefined) {
    logs = logs.filter((l) => l.success === filters.success);
  }

  if (filters.from) {
    logs = logs.filter((l) => new Date(l.timestamp) >= new Date(filters.from));
  }

  if (filters.to) {
    logs = logs.filter((l) => new Date(l.timestamp) <= new Date(filters.to));
  }

  // Most recent first
  return logs.reverse();
}

/**
 * Get login history for a specific user
 */
export function getLoginHistory(userId) {
  return getLogs({ userId, action: 'login' });
}

/**
 * Get all login attempts (for admin dashboard)
 */
export function getAllLoginAttempts() {
  return getLogs({ action: 'login' });
}
