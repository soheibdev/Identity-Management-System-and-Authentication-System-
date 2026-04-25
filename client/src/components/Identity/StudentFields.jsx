import { DEPARTMENTS, DIPLOMA_TYPES, HONORS } from '../../utils/constants';

export default function StudentFields({ data, onChange, errors }) {
  const set = (field) => (e) => onChange({ ...data, [field]: e.target.value });

  return (
    <>
      <div className="form-row">
        <div className="form-group">
          <label className="form-label">National ID *</label>
          <input className={`form-input ${errors?.nationalId ? 'error' : ''}`} value={data.nationalId || ''} onChange={set('nationalId')} />
          {errors?.nationalId && <div className="form-error">{errors.nationalId}</div>}
        </div>
        <div className="form-group">
          <label className="form-label">Program / Major *</label>
          <input className={`form-input ${errors?.program ? 'error' : ''}`} value={data.program || ''} onChange={set('program')} />
          {errors?.program && <div className="form-error">{errors.program}</div>}
        </div>
      </div>

      <div className="form-row">
        <div className="form-group">
          <label className="form-label">Faculty *</label>
          <input className={`form-input ${errors?.faculty ? 'error' : ''}`} value={data.faculty || ''} onChange={set('faculty')} />
          {errors?.faculty && <div className="form-error">{errors.faculty}</div>}
        </div>
        <div className="form-group">
          <label className="form-label">Department *</label>
          <select className={`form-select ${errors?.department ? 'error' : ''}`} value={data.department || ''} onChange={set('department')}>
            <option value="">Select</option>
            {DEPARTMENTS.map((d) => <option key={d} value={d}>{d}</option>)}
          </select>
          {errors?.department && <div className="form-error">{errors.department}</div>}
        </div>
      </div>

      <div className="form-row">
        <div className="form-group">
          <label className="form-label">Entry Year *</label>
          <input type="number" className={`form-input ${errors?.entryYear ? 'error' : ''}`} value={data.entryYear || ''} onChange={set('entryYear')} min="2000" max="2099" />
          {errors?.entryYear && <div className="form-error">{errors.entryYear}</div>}
        </div>
        <div className="form-group">
          <label className="form-label">Group</label>
          <input className="form-input" value={data.group || ''} onChange={set('group')} />
        </div>
      </div>

      <div className="form-row">
        <div className="form-group">
          <label className="form-label">Diploma Type</label>
          <select className="form-select" value={data.diplomaType || ''} onChange={set('diplomaType')}>
            <option value="">Select</option>
            {DIPLOMA_TYPES.map((d) => <option key={d} value={d}>{d}</option>)}
          </select>
        </div>
        <div className="form-group">
          <label className="form-label">Diploma Year</label>
          <input type="number" className="form-input" value={data.diplomaYear || ''} onChange={set('diplomaYear')} min="2000" max="2099" />
        </div>
      </div>

      <div className="form-row">
        <div className="form-group">
          <label className="form-label">Honors</label>
          <select className="form-select" value={data.honors || ''} onChange={set('honors')}>
            <option value="">Select</option>
            {HONORS.map((h) => <option key={h} value={h}>{h}</option>)}
          </select>
        </div>
        <div className="form-group">
          <label className="form-label">Scholarship</label>
          <select className="form-select" value={data.scholarship || 'no'} onChange={set('scholarship')}>
            <option value="yes">Yes</option>
            <option value="no">No</option>
          </select>
        </div>
      </div>

      <div className="form-group">
        <label className="form-label">Student Status</label>
        <select className="form-select" value={data.studentStatus || 'active'} onChange={set('studentStatus')}>
          <option value="active">Active</option>
          <option value="suspended">Suspended</option>
          <option value="graduated">Graduated</option>
          <option value="expelled">Expelled</option>
        </select>
      </div>
    </>
  );
}
