import { useState } from 'react';
import { SECURITY_QUESTIONS } from '../../utils/constants';

export default function SecurityQuestions({ mode = 'setup', questions = [], onSubmit, loading }) {
  const [q1, setQ1] = useState(questions[0]?.question || '');
  const [a1, setA1] = useState('');
  const [q2, setQ2] = useState(questions[1]?.question || '');
  const [a2, setA2] = useState('');

  const availableQ2 = SECURITY_QUESTIONS.filter((q) => q !== q1);

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit([
      { question: q1, answer: a1 },
      { question: q2, answer: a2 },
    ]);
  };

  if (mode === 'verify') {
    return (
      <form onSubmit={handleSubmit}>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: 16 }}>
          Answer your security questions to continue
        </p>
        <div className="form-group">
          <label className="form-label">{q1 || 'Security Question 1'}</label>
          <input className="form-input" value={a1} onChange={(e) => setA1(e.target.value)} required placeholder="Your answer" />
        </div>
        <div className="form-group">
          <label className="form-label">{q2 || 'Security Question 2'}</label>
          <input className="form-input" value={a2} onChange={(e) => setA2(e.target.value)} required placeholder="Your answer" />
        </div>
        <button type="submit" className="btn btn-primary" style={{ width: '100%', justifyContent: 'center' }} disabled={loading}>
          {loading ? 'Verifying...' : 'Verify'}
        </button>
      </form>
    );
  }

  return (
    <form onSubmit={handleSubmit}>
      <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: 16 }}>
        Choose 2 security questions and provide answers
      </p>
      <div className="form-group">
        <label className="form-label">Question 1</label>
        <select className="form-select" value={q1} onChange={(e) => setQ1(e.target.value)} required>
          <option value="">Select a question</option>
          {SECURITY_QUESTIONS.map((q) => <option key={q} value={q}>{q}</option>)}
        </select>
      </div>
      <div className="form-group">
        <label className="form-label">Answer 1</label>
        <input className="form-input" value={a1} onChange={(e) => setA1(e.target.value)} required placeholder="Your answer" />
      </div>
      <div className="form-group">
        <label className="form-label">Question 2</label>
        <select className="form-select" value={q2} onChange={(e) => setQ2(e.target.value)} required>
          <option value="">Select a question</option>
          {availableQ2.map((q) => <option key={q} value={q}>{q}</option>)}
        </select>
      </div>
      <div className="form-group">
        <label className="form-label">Answer 2</label>
        <input className="form-input" value={a2} onChange={(e) => setA2(e.target.value)} required placeholder="Your answer" />
      </div>
      <button type="submit" className="btn btn-primary" style={{ width: '100%', justifyContent: 'center' }} disabled={!q1 || !a1 || !q2 || !a2 || loading}>
        {loading ? 'Saving...' : 'Save Security Questions'}
      </button>
    </form>
  );
}
