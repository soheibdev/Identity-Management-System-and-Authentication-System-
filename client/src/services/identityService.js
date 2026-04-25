// ============================
// identityService.js — LocalStorage CRUD for Identity Management
// ============================
import { LS_KEYS, ALLOWED_TRANSITIONS, DEFAULT_AUTH_LEVELS } from '../utils/constants';
import { generateUserId } from '../utils/idGenerator';

function loadUsers() {
  try {
    const raw = localStorage.getItem(LS_KEYS.USERS);
    let users = raw ? JSON.parse(raw) : [];
    
    // Migrate existing users to new data structure
    users = users.map(u => {
      if (!u.role) u.role = u.userType || 'student';
      if (!u.userType) u.userType = u.role; // backwards compatibility
      
      if (typeof u.authLevel === 'number') {
        u.authLevel = `L${u.authLevel}`;
      }
      
      if (!u.mfa) {
        u.mfa = {
          otpEnabled: u.otpEnabled || false,
          totpSecret: u.totpSecret || null,
          securityQuestions: u.securityQuestions || []
        };
      }
      
      if (!u.passwordHistory) u.passwordHistory = [];
      if (u.isFirstLogin === undefined) u.isFirstLogin = true;
      
      return u;
    });
    
    return users;
  } catch {
    return [];
  }
}

function saveUsers(users) {
  localStorage.setItem(LS_KEYS.USERS, JSON.stringify(users));
}

/**
 * Create a new user identity
 */
export function createUser(userType, data) {
  const users = loadUsers();
  const id = generateUserId(userType);
  const now = new Date().toISOString();

  const role = data.role || userType;
  
  // Set default auth levels based on role
  // Student = L1, Faculty = L2, Admin = L4
  let defaultAuthLevel = 'L1';
  if (role === 'faculty') defaultAuthLevel = 'L2';
  if (role === 'admin') defaultAuthLevel = 'L4';
  
  const authLevelStr = data.authLevel || defaultAuthLevel;

  const user = {
    id,
    userType: role, // Keep for backward compatibility
    role: role,
    identityStatus: 'pending',
    authLevel: authLevelStr,
    createdAt: now,
    updatedAt: now,
    modificationHistory: [
      { action: 'created', timestamp: now, details: 'User identity created' },
    ],
    // Auth fields
    password: null,
    passwordHistory: [],
    failedAttempts: 0,
    lockedUntil: null,
    isFirstLogin: true,
    mfa: {
      otpEnabled: role === 'faculty' || role === 'admin',
      securityQuestions: []
    },
    // Spread data last so it can override defaults
    ...data,
  };

  users.push(user);
  saveUsers(users);
  return user;
}

/**
 * Get all users, optionally filtered
 */
export function getUsers(filters = {}) {
  let users = loadUsers();

  if (filters.search) {
    const s = filters.search.toLowerCase();
    users = users.filter(
      (u) =>
        u.firstName?.toLowerCase().includes(s) ||
        u.lastName?.toLowerCase().includes(s) ||
        u.email?.toLowerCase().includes(s) ||
        u.id?.toLowerCase().includes(s) ||
        u.department?.toLowerCase().includes(s)
    );
  }

  if (filters.userType) {
    users = users.filter((u) => u.userType === filters.userType);
  }

  if (filters.identityStatus) {
    users = users.filter((u) => u.identityStatus === filters.identityStatus);
  }

  if (filters.year) {
    users = users.filter((u) => u.entryYear === filters.year || u.id?.includes(filters.year));
  }

  if (filters.department) {
    users = users.filter((u) =>
      u.department?.toLowerCase() === filters.department.toLowerCase() ||
      u.primaryDepartment?.toLowerCase() === filters.department.toLowerCase()
    );
  }

  return users;
}

/**
 * Get a single user by ID
 */
export function getUserById(id) {
  const users = loadUsers();
  return users.find((u) => u.id === id) || null;
}

/**
 * Get a single user by email
 */
export function getUserByEmail(email) {
  const users = loadUsers();
  return users.find((u) => u.email?.toLowerCase() === email.toLowerCase()) || null;
}

/**
 * Update user data
 */
export function updateUser(id, updates) {
  const users = loadUsers();
  const index = users.findIndex((u) => u.id === id);
  if (index === -1) throw new Error('User not found');

  const now = new Date().toISOString();
  const old = { ...users[index] };

  // Track what changed
  const changes = [];
  Object.keys(updates).forEach((key) => {
    if (key !== 'modificationHistory' && key !== 'updatedAt' && old[key] !== updates[key]) {
      changes.push(`${key}: "${old[key]}" → "${updates[key]}"`);
    }
  });

  users[index] = {
    ...users[index],
    ...updates,
    updatedAt: now,
    modificationHistory: [
      ...(users[index].modificationHistory || []),
      {
        action: 'updated',
        timestamp: now,
        details: changes.join('; ') || 'No fields changed',
      },
    ],
  };

  saveUsers(users);
  return users[index];
}

/**
 * Change user identity status with transition validation
 */
export function changeStatus(id, newStatus) {
  const users = loadUsers();
  const user = users.find((u) => u.id === id);
  if (!user) throw new Error('User not found');

  const allowed = ALLOWED_TRANSITIONS[user.identityStatus] || [];
  if (!allowed.includes(newStatus)) {
    throw new Error(
      `Cannot transition from "${user.identityStatus}" to "${newStatus}". Allowed: ${allowed.join(', ') || 'none'}`
    );
  }

  return updateUser(id, { identityStatus: newStatus });
}

/**
 * Delete a user (admin only)
 */
export function deleteUser(id) {
  const users = loadUsers();
  const filtered = users.filter((u) => u.id !== id);
  saveUsers(filtered);
}

/**
 * Check for duplicate (same name + DOB)
 */
export function checkDuplicate(firstName, lastName, dob, excludeId = null) {
  const users = loadUsers();
  return users.find(
    (u) =>
      u.firstName?.toLowerCase() === firstName?.toLowerCase() &&
      u.lastName?.toLowerCase() === lastName?.toLowerCase() &&
      u.dateOfBirth === dob &&
      u.id !== excludeId
  );
}

/**
 * Get all users (raw)
 */
export function getAllUsers() {
  const users = loadUsers();
  if (users.length === 0) {
    try {
      seedDefaultAdmin();
      return loadUsers();
    } catch {
      return [{
        id: 'ADM202400000',
        firstName: 'Mohamed',
        lastName: 'Laaraf',
        email: 'mohamed.laaraf@etu.univ-batna2.dz',
        password: 'Admin@1234',
        role: 'admin',
        userType: 'admin',
        authLevel: 'L4',
        identityStatus: 'active',
        isFirstLogin: true,
        mfa: { otpEnabled: true, securityQuestions: [] }
      }];
    }
  }
  return users;
}

/**
 * Seed default admin if none exists
 */
export function seedDefaultAdmin() {
  const users = loadUsers();
  const existingAdmin = users.find((u) => u.userType === 'admin' && (u.email === 'admin@university.dz' || u.email === 'mohamed.laaraf@etu.univ-batna2.dz'));

  if (existingAdmin) {
    if (existingAdmin.email === 'admin@university.dz') {
      existingAdmin.email = 'mohamed.laaraf@etu.univ-batna2.dz';
    }
    if (existingAdmin.password && existingAdmin.password.startsWith('$2')) {
      existingAdmin.password = 'Admin@1234';
      existingAdmin.lockedUntil = null;
      existingAdmin.failedAttempts = 0;
      existingAdmin.isFirstLogin = true;
    }
    saveUsers(users);
    return;
  }

  const hasAdmin = users.some((u) => u.userType === 'admin' || u.role === 'admin');
  if (!hasAdmin) {
    createUser('admin', {
      firstName: 'Mohamed',
      lastName: 'Laaraf',
      email: 'mohamed.laaraf@etu.univ-batna2.dz',
      password: 'Admin@1234',
      phone: '+213555000000',
      dateOfBirth: '1985-01-01',
      placeOfBirth: 'Algiers',
      nationality: 'Algerian',
      gender: 'male',
      identityStatus: 'active',
      isFirstLogin: true, 
      authLevel: 'L4', 
      role: 'admin',
      userType: 'admin',
      department: 'Administration',
      jobTitle: 'System Administrator',
      mfa: {
        otpEnabled: true,
        securityQuestions: []
      }
    });
  }
}
