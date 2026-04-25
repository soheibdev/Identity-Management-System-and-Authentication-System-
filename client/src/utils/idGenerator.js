// ============================
// idGenerator.js — Unique ID generation
// ============================
import { ID_PREFIXES, LS_KEYS } from './constants';

function getExistingIds() {
  try {
    const raw = localStorage.getItem(LS_KEYS.USERS);
    if (!raw) return [];
    const users = JSON.parse(raw);
    return users.map((u) => u.id);
  } catch {
    return [];
  }
}

function randomDigits(n) {
  let result = '';
  for (let i = 0; i < n; i++) {
    result += Math.floor(Math.random() * 10).toString();
  }
  return result;
}

/**
 * Generate a unique ID like STU2024XXXXX
 * @param {'student'|'faculty'|'staff'|'admin'} userType
 * @returns {string} unique ID
 */
export function generateUserId(userType) {
  const prefix = ID_PREFIXES[userType] || 'USR';
  const year = new Date().getFullYear();
  const existingIds = getExistingIds();

  let id;
  let attempts = 0;
  do {
    id = `${prefix}${year}${randomDigits(5)}`;
    attempts++;
    if (attempts > 1000) {
      // Fallback: use timestamp
      id = `${prefix}${year}${Date.now().toString().slice(-5)}`;
      break;
    }
  } while (existingIds.includes(id));

  return id;
}
