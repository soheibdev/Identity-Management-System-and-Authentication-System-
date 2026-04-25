import { DEPARTMENTS } from '../../utils/constants';

export default function StaffFields({ data, onChange, errors }) {
  const set = (field) => (e) => onChange({ ...data, [field]: e.target.value });

  return (
    <>
      <div className="form-row">
        <div className="form-group">
          <label className="form-label">Department *</label>
          <select className={`form-select ${errors?.department ? 'error' : ''}`} value={data.department || ''} onChange={set('department')}>
            <option value="">Select</option>
            {DEPARTMENTS.map((d) => <option key={d} value={d}>{d}</option>)}
          </select>
          {errors?.department && <div className="form-error">{errors.department}</div>}
        </div>
        <div className="form-group">
          <label className="form-label">Job Title *</label>
          <input className={`form-input ${errors?.jobTitle ? 'error' : ''}`} value={data.jobTitle || ''} onChange={set('jobTitle')} />
          {errors?.jobTitle && <div className="form-error">{errors.jobTitle}</div>}
        </div>
      </div>
      <div className="form-row">
        <div className="form-group">
          <label className="form-label">Grade *</label>
          <input className={`form-input ${errors?.grade ? 'error' : ''}`} value={data.grade || ''} onChange={set('grade')} />
          {errors?.grade && <div className="form-error">{errors.grade}</div>}
        </div>
        <div className="form-group">
          <label className="form-label">Entry Date *</label>
          <input type="date" className={`form-input ${errors?.entryDate ? 'error' : ''}`} value={data.entryDate || ''} onChange={set('entryDate')} />
          {errors?.entryDate && <div className="form-error">{errors.entryDate}</div>}
        </div>
      </div>
    </>
  );
}
