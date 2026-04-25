// ============================
// constants.js — App-wide constants
// ============================

export const USER_TYPES = {
  STUDENT: 'student',
  FACULTY: 'faculty',
  STAFF: 'staff',
  ADMIN: 'admin',
};

export const USER_TYPE_LABELS = {
  student: 'Student',
  faculty: 'Faculty',
  staff: 'Staff',
  admin: 'Admin',
};

export const ID_PREFIXES = {
  student: 'STU',
  faculty: 'FAC',
  staff: 'STF',
  phd: 'PHD',
  temporary: 'TMP',
  admin: 'ADM',
};

export const IDENTITY_STATUSES = {
  PENDING: 'pending',
  ACTIVE: 'active',
  SUSPENDED: 'suspended',
  INACTIVE: 'inactive',
  ARCHIVED: 'archived',
};

export const STATUS_LABELS = {
  pending: 'Pending',
  active: 'Active',
  suspended: 'Suspended',
  inactive: 'Inactive',
  archived: 'Archived',
};

export const STATUS_COLORS = {
  pending: '#f59e0b',
  active: '#10b981',
  suspended: '#ef4444',
  inactive: '#6b7280',
  archived: '#8b5cf6',
};

// Valid status transitions
export const ALLOWED_TRANSITIONS = {
  pending: ['active'],
  active: ['suspended', 'inactive'],
  suspended: ['active'],
  inactive: ['archived'],
  archived: [],
};

export const STUDENT_STATUSES = ['active', 'suspended', 'graduated', 'expelled'];

export const AUTH_LEVELS = {
  L1: 1, // Password only
  L2: 2, // Password + SMS OTP
  L3: 3, // Password + OTP + TOTP
  L4: 4, // Password + OTP + TOTP + Security Questions
};

export const DEFAULT_AUTH_LEVELS = {
  student: 1,
  faculty: 2,
  staff: 1,
  admin: 4,
};

export const MAX_AUTH_LEVELS = {
  student: 2,
  faculty: 3,
  staff: 2,
  admin: 4,
};

export const SECURITY_QUESTIONS = [
  "What was the name of your first pet?",
  "When was the last time nouuuur used his mind",
  "What city were you born in?",
  "What is your mother's maiden name?",
  "What was the name of your first school?",
  "What is your favorite book?",
  "What was the make of your first car?",
  "What is the name of the street you grew up on?",
  "What was your childhood nickname?",
  "What is your favorite movie?",
  "What was the name of your best childhood friend?",
];

export const FACULTY_RANKS = [
  'Professor',
  'Associate Professor',
  'Assistant Professor',
  'Lecturer',
  'Teaching Assistant',
];

export const EMPLOYMENT_CATEGORIES = [
  'Full-time',
  'Part-time',
  'Visiting',
  'Adjunct',
];

export const CONTRACT_TYPES = [
  'Permanent',
  'Fixed-term',
  'Temporary',
];

export const DIPLOMA_TYPES = [
  'Sciences',
  'Mathematics',
  'Literature',
  'Technical',
  'Economics',
  'Languages',
];

export const HONORS = [
  'None',
  'Fairly Good',
  'Good',
  'Very Good',
  'Excellent',
];

export const DEPARTMENTS = [
  'Computer Science',
  'Mathematics',
  'Physics',
  'Chemistry',
  'Biology',
  'English',
  'French',
  'Arabic',
  'History',
  'Economics',
  'Law',
  'Medicine',
  'Engineering',
  'Architecture',
];

export const API_URL = '/api';

export const LS_KEYS = {
  USERS: 'iam_users',
  AUDIT_LOGS: 'iam_audit_logs',
  CURRENT_SESSION: 'iam_current_session',
  PASSWORD_HISTORY: 'iam_password_history',
};
