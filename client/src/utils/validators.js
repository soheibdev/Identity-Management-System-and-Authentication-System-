// ============================
// validators.js — Form validation utilities
// ============================

export function validateName(name) {
  if (!name || name.trim().length < 2) {
    return 'Name must be at least 2 characters';
  }
  return null;
}

export function validateEmail(email) {
  if (!email) return 'Email is required';
  const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!regex.test(email)) return 'Invalid email format';
  return null;
}

export function isEmailUnique(email, users, excludeId = null) {
  const found = users.find(
    (u) => u.email.toLowerCase() === email.toLowerCase() && u.id !== excludeId
  );
  return !found;
}

export function validatePhone(phone) {
  if (!phone) return 'Phone number is required';
  const cleaned = phone.replace(/[\s\-\+\(\)]/g, '');
  if (!/^\d{8,15}$/.test(cleaned)) return 'Phone must contain only digits (8-15 digits)';
  return null;
}

export function validateAge(dob, minAge = 16) {
  if (!dob) return 'Date of birth is required';
  const birthDate = new Date(dob);
  const today = new Date();
  if (birthDate > today) return 'Date of birth cannot be in the future';
  let age = today.getFullYear() - birthDate.getFullYear();
  const monthDiff = today.getMonth() - birthDate.getMonth();
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
    age--;
  }
  if (age < minAge) return `Must be at least ${minAge} years old`;
  return null;
}

export function validateRequired(value, fieldName) {
  if (!value || (typeof value === 'string' && !value.trim())) {
    return `${fieldName} is required`;
  }
  return null;
}

export function validateDOB(dob) {
  if (!dob) return 'Date of birth is required';
  const birthDate = new Date(dob);
  const today = new Date();
  if (birthDate > today) return 'Date of birth cannot be in the future';
  return null;
}

export function checkDuplicate(firstName, lastName, dob, users, excludeId = null) {
  return users.find(
    (u) =>
      u.firstName.toLowerCase() === firstName.toLowerCase() &&
      u.lastName.toLowerCase() === lastName.toLowerCase() &&
      u.dateOfBirth === dob &&
      u.id !== excludeId
  );
}

export function validateCommonFields(data, users, excludeId = null) {
  const errors = {};

  const fnErr = validateName(data.firstName);
  if (fnErr) errors.firstName = fnErr;

  const lnErr = validateName(data.lastName);
  if (lnErr) errors.lastName = lnErr;

  const dobErr = validateDOB(data.dateOfBirth);
  if (dobErr) errors.dateOfBirth = dobErr;

  const emailErr = validateEmail(data.email);
  if (emailErr) {
    errors.email = emailErr;
  } else if (!isEmailUnique(data.email, users, excludeId)) {
    errors.email = 'Email already exists';
  }

  const phoneErr = validatePhone(data.phone);
  if (phoneErr) errors.phone = phoneErr;

  if (!data.placeOfBirth?.trim()) errors.placeOfBirth = 'Place of birth is required';
  if (!data.nationality?.trim()) errors.nationality = 'Nationality is required';
  if (!data.gender) errors.gender = 'Gender is required';

  return errors;
}

export function validateStudentFields(data, users, excludeId = null) {
  const errors = validateCommonFields(data, users, excludeId);

  const ageErr = validateAge(data.dateOfBirth, 16);
  if (ageErr) errors.dateOfBirth = ageErr;

  if (!data.nationalId?.trim()) errors.nationalId = 'National ID is required';
  if (!data.program?.trim()) errors.program = 'Program/Major is required';
  if (!data.entryYear) errors.entryYear = 'Entry year is required';
  if (!data.faculty?.trim()) errors.faculty = 'Faculty is required';
  if (!data.department?.trim()) errors.department = 'Department is required';

  return errors;
}

export function validateFacultyFields(data, users, excludeId = null) {
  const errors = validateCommonFields(data, users, excludeId);

  if (!data.rank) errors.rank = 'Rank is required';
  if (!data.employmentCategory) errors.employmentCategory = 'Employment category is required';
  if (!data.appointmentDate) errors.appointmentDate = 'Appointment date is required';
  if (!data.primaryDepartment) errors.primaryDepartment = 'Primary department is required';

  return errors;
}

export function validateStaffFields(data, users, excludeId = null) {
  const errors = validateCommonFields(data, users, excludeId);

  if (!data.department?.trim()) errors.department = 'Department is required';
  if (!data.jobTitle?.trim()) errors.jobTitle = 'Job title is required';
  if (!data.grade?.trim()) errors.grade = 'Grade is required';
  if (!data.entryDate) errors.entryDate = 'Entry date is required';

  return errors;
}
