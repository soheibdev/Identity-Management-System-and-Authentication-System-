import { useState, useRef, useEffect } from 'react';

export default function OTPInput({ length = 6, onComplete, onResend, cooldown = 60, loading }) {
  const [values, setValues] = useState(Array(length).fill(''));
  const [timer, setTimer] = useState(cooldown);
  const inputs = useRef([]);

  useEffect(() => {
    if (timer > 0) {
      const t = setTimeout(() => setTimer(timer - 1), 1000);
      return () => clearTimeout(t);
    }
  }, [timer]);

  useEffect(() => {
    inputs.current[0]?.focus();
  }, []);

  const handleChange = (i, val) => {
    if (!/^\d?$/.test(val)) return;
    const newVals = [...values];
    newVals[i] = val;
    setValues(newVals);

    if (val && i < length - 1) {
      inputs.current[i + 1]?.focus();
    }

    if (newVals.every((v) => v) && newVals.join('').length === length) {
      onComplete(newVals.join(''));
    }
  };

  const handleKeyDown = (i, e) => {
    if (e.key === 'Backspace' && !values[i] && i > 0) {
      inputs.current[i - 1]?.focus();
    }
  };

  const handleResend = () => {
    setTimer(cooldown);
    onResend?.();
  };

  return (
    <div style={{ textAlign: 'center' }}>
      <p style={{ color: 'var(--text-secondary)', marginBottom: 8, fontSize: '0.9rem' }}>
        Enter the {length}-digit code sent to your phone
      </p>
      <div className="otp-input-group">
        {values.map((v, i) => (
          <input
            key={i}
            ref={(el) => (inputs.current[i] = el)}
            type="text"
            inputMode="numeric"
            maxLength={1}
            value={v}
            onChange={(e) => handleChange(i, e.target.value)}
            onKeyDown={(e) => handleKeyDown(i, e)}
            disabled={loading}
          />
        ))}
      </div>
      <div style={{ marginTop: 16, fontSize: '0.85rem' }}>
        {timer > 0 ? (
          <span style={{ color: 'var(--text-secondary)' }}>
            Resend code in {timer}s
          </span>
        ) : (
          <button className="btn btn-outline btn-sm" onClick={handleResend} disabled={loading}>
            Resend Code
          </button>
        )}
      </div>
    </div>
  );
}
