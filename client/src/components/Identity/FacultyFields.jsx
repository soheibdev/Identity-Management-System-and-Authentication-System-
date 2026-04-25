import { DEPARTMENTS, FACULTY_RANKS, EMPLOYMENT_CATEGORIES, CONTRACT_TYPES } from '../../utils/constants';

export default function FacultyFields({ data, onChange, errors }) {
  const set = (field) => (e) => onChange({ ...data, [field]: e.target.value });

  return (
    <>
      <div className="form-row">
        <div className="form-group">
          <label className="form-label">Rank *</label>
          <select className={`form-select ${errors?.rank ? 'error' : ''}`} value={data.rank || ''} onChange={set('rank')}>
            <option value="">Select</option>
            {FACULTY_RANKS.map((r) => <option key={r} value={r}>{r}</option>)}
          </select>
          {errors?.rank && <div className="form-error">{errors.rank}</div>}
        </div>
        <div className="form-group">
          <label className="form-label">Employment Category *</label>
          <select className={`form-select ${errors?.employmentCategory ? 'error' : ''}`} value={data.employmentCategory || ''} onChange={set('employmentCategory')}>
            <option value="">Select</option>
            {EMPLOYMENT_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
          {errors?.employmentCategory && <div className="form-error">{errors.employmentCategory}</div>}
        </div>
      </div>

      <div className="form-row">
        <div className="form-group">
          <label className="form-label">Primary Department *</label>
          <select className={`form-select ${errors?.primaryDepartment ? 'error' : ''}`} value={data.primaryDepartment || ''} onChange={set('primaryDepartment')}>
            <option value="">Select</option>
            {DEPARTMENTS.map((d) => <option key={d} value={d}>{d}</option>)}
          </select>
          {errors?.primaryDepartment && <div className="form-error">{errors.primaryDepartment}</div>}
        </div>
        <div className="form-group">
          <label className="form-label">Secondary Department</label>
          <select className="form-select" value={data.secondaryDepartment || ''} onChange={set('secondaryDepartment')}>
            <option value="">None</option>
            {DEPARTMENTS.filter((d) => d !== data.primaryDepartment).map((d) => <option key={d} value={d}>{d}</option>)}
          </select>
        </div>
      </div>

      <div className="form-row">
        <div className="form-group">
          <label className="form-label">Appointment Start Date *</label>
          <input type="date" className={`form-input ${errors?.appointmentDate ? 'error' : ''}`} value={data.appointmentDate || ''} onChange={set('appointmentDate')} />
          {errors?.appointmentDate && <div className="form-error">{errors.appointmentDate}</div>}
        </div>
        <div className="form-group">
          <label className="form-label">Teaching Hours / Week</label>
          <input type="number" className="form-input" value={data.teachingHours || ''} onChange={set('teachingHours')} min="0" />
        </div>
      </div>

      <div className="form-row">
        <div className="form-group">
          <label className="form-label">Office Building</label>
          <input className="form-input" value={data.officeBuilding || ''} onChange={set('officeBuilding')} />
        </div>
        <div className="form-group">
          <label className="form-label">Office Room</label>
          <input className="form-input" value={data.officeRoom || ''} onChange={set('officeRoom')} />
        </div>
      </div>

      <div className="form-row">
        <div className="form-group">
          <label className="form-label">PhD Institution</label>
          <input className="form-input" value={data.phdInstitution || ''} onChange={set('phdInstitution')} />
        </div>
        <div className="form-group">
          <label className="form-label">Research Areas</label>
          <input className="form-input" value={data.researchAreas || ''} onChange={set('researchAreas')} placeholder="Comma separated" />
        </div>
      </div>

      <div className="form-row">
        <div className="form-group">
          <label className="form-label">Contract Type</label>
          <select className="form-select" value={data.contractType || ''} onChange={set('contractType')}>
            <option value="">Select</option>
            {CONTRACT_TYPES.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>
        <div className="form-group">
          <label className="form-label">Can Supervise PhD</label>
          <select className="form-select" value={data.canSupervise || 'no'} onChange={set('canSupervise')}>
            <option value="yes">Yes</option>
            <option value="no">No</option>
          </select>
        </div>
      </div>
    </>
  );
}
