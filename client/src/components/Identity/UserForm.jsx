import { useState } from 'react';
import { USER_TYPES } from '../../utils/constants';
import { validateStudentFields, validateFacultyFields, validateStaffFields, validateCommonFields, checkDuplicate } from '../../utils/validators';
import { validatePassword } from '../../utils/passwordPolicy';
import { createUser, getAllUsers, checkDuplicate as checkDup } from '../../services/identityService';
import { hashPassword } from '../../services/authService';
import StudentFields from './StudentFields';
import FacultyFields from './FacultyFields';
import StaffFields from './StaffFields';
import PasswordStrength from '../common/PasswordStrength';

const emptyForm = {
  firstName: '', lastName: '', dateOfBirth: '', placeOfBirth: '',
  nationality: '', gender: '', email: '', phone: '', password: '',
};

export default function UserForm({ onSuccess }) {
  const [userType, setUserType] = useState('student');
  const [formData, setFormData] = useState({ ...emptyForm });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const validate = () => {
    const users = getAllUsers();
    let errs;
    if (userType === 'student') errs = validateStudentFields(formData, users);
    else if (userType === 'faculty') errs = validateFacultyFields(formData, users);
    else if (userType === 'staff') errs = validateStaffFields(formData, users);
    else errs = validateCommonFields(formData, users);

    // Password validation
    const pwdErrs = validatePassword(formData.password);
    if (pwdErrs.length) errs.password = pwdErrs[0];

    // Duplicate check
    const dup = checkDup(formData.firstName, formData.lastName, formData.dateOfBirth);
    if (dup) errs.firstName = 'A user with this name and date of birth already exists';

    return errs;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate();
    setErrors(errs);
    if (Object.keys(errs).length > 0) return;

    setSubmitting(true);
    try {
      // Hash the initial password
      const hashData = await hashPassword(formData.password);
      const userPayload = { ...formData, password: hashData.hash };

      const user = createUser(userType, userPayload);
      setFormData({ ...emptyForm });
      setErrors({});
      onSuccess?.(user);
    } catch (err) {
      setErrors({ general: err.message || 'Failed to create user' });
    }
    setSubmitting(false);
  };

  return (
    <form onSubmit={handleSubmit}>
      {errors.general && (
        <div style={{ padding: '10px 14px', background: '#fee2e2', color: '#991b1b', borderRadius: 8, marginBottom: 16, fontSize: '0.88rem' }}>
          {errors.general}
        </div>
      )}

      <div className="form-group">
        <label className="form-label">User Type</label>
        <div style={{ display: 'flex', gap: 8 }}>
          {Object.entries({ student: '🎓 Student', faculty: '👨‍🏫 Faculty', staff: '🧑‍💼 Staff' }).map(([key, label]) => (
            <button key={key} type="button" className={`btn ${userType === key ? 'btn-primary' : 'btn-secondary'}`} onClick={() => setUserType(key)}>
              {label}
            </button>
          ))}
        </div>
      </div>

      <h3 style={{ marginBottom: 16, marginTop: 8, fontSize: '1rem', fontWeight: 600 }}>Personal Information</h3>

      <div className="form-row">
        <div className="form-group">
          <label className="form-label">First Name *</label>
          <input className={`form-input ${errors?.firstName ? 'error' : ''}`} value={formData.firstName} onChange={(e) => setFormData({ ...formData, firstName: e.target.value })} />
          {errors?.firstName && <div className="form-error">{errors.firstName}</div>}
        </div>
        <div className="form-group">
          <label className="form-label">Last Name *</label>
          <input className={`form-input ${errors?.lastName ? 'error' : ''}`} value={formData.lastName} onChange={(e) => setFormData({ ...formData, lastName: e.target.value })} />
          {errors?.lastName && <div className="form-error">{errors.lastName}</div>}
        </div>
      </div>

      <div className="form-row">
        <div className="form-group">
          <label className="form-label">Date of Birth *</label>
          <input type="date" className={`form-input ${errors?.dateOfBirth ? 'error' : ''}`} value={formData.dateOfBirth} onChange={(e) => setFormData({ ...formData, dateOfBirth: e.target.value })} />
          {errors?.dateOfBirth && <div className="form-error">{errors.dateOfBirth}</div>}
        </div>
        <div className="form-group">
          <label className="form-label">Place of Birth *</label>
          <input className={`form-input ${errors?.placeOfBirth ? 'error' : ''}`} value={formData.placeOfBirth} onChange={(e) => setFormData({ ...formData, placeOfBirth: e.target.value })} />
          {errors?.placeOfBirth && <div className="form-error">{errors.placeOfBirth}</div>}
        </div>
      </div>

      <div className="form-row">
        <div className="form-group">
          <label className="form-label">Nationality *</label>
          <input className={`form-input ${errors?.nationality ? 'error' : ''}`} value={formData.nationality} onChange={(e) => setFormData({ ...formData, nationality: e.target.value })} />
          {errors?.nationality && <div className="form-error">{errors.nationality}</div>}
        </div>
        <div className="form-group">
          <label className="form-label">Gender *</label>
          <select className={`form-select ${errors?.gender ? 'error' : ''}`} value={formData.gender} onChange={(e) => setFormData({ ...formData, gender: e.target.value })}>
            <option value="">Select</option>
            <option value="male">Male</option>
            <option value="female">Female</option>
          </select>
          {errors?.gender && <div className="form-error">{errors.gender}</div>}
        </div>
      </div>

      <div className="form-row">
        <div className="form-group">
          <label className="form-label">Email *</label>
          <input type="email" className={`form-input ${errors?.email ? 'error' : ''}`} value={formData.email} onChange={(e) => setFormData({ ...formData, email: e.target.value })} />
          {errors?.email && <div className="form-error">{errors.email}</div>}
        </div>
        <div className="form-group">
          <label className="form-label">Phone Number *</label>
          <input className={`form-input ${errors?.phone ? 'error' : ''}`} value={formData.phone} onChange={(e) => setFormData({ ...formData, phone: e.target.value })} placeholder="+213XXXXXXXXX" />
          {errors?.phone && <div className="form-error">{errors.phone}</div>}
        </div>
      </div>

      <div className="form-group">
        <label className="form-label">Initial Password *</label>
        <input type="password" className={`form-input ${errors?.password ? 'error' : ''}`} value={formData.password} onChange={(e) => setFormData({ ...formData, password: e.target.value })} />
        {errors?.password && <div className="form-error">{errors.password}</div>}
        <PasswordStrength password={formData.password} />
      </div>

      <h3 style={{ marginBottom: 16, marginTop: 24, fontSize: '1rem', fontWeight: 600 }}>
        {userType === 'student' ? '🎓 Student Details' : userType === 'faculty' ? '👨‍🏫 Faculty Details' : '🧑‍💼 Staff Details'}
      </h3>

      {userType === 'student' && <StudentFields data={formData} onChange={setFormData} errors={errors} />}
      {userType === 'faculty' && <FacultyFields data={formData} onChange={setFormData} errors={errors} />}
      {userType === 'staff' && <StaffFields data={formData} onChange={setFormData} errors={errors} />}

      <div style={{ marginTop: 28 }}>
        <button type="submit" className="btn btn-primary btn-lg" disabled={submitting}>
          {submitting ? 'Creating...' : '➕ Create User'}
        </button>
      </div>
    </form>
  );
}
