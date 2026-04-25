import { getPasswordStrength, getStrengthLabel, getStrengthColor } from '../../utils/passwordPolicy';

export default function PasswordStrength({ password }) {
  const score = getPasswordStrength(password);
  const label = getStrengthLabel(score);
  const color = getStrengthColor(score);
  const width = `${(score / 4) * 100}%`;

  if (!password) return null;

  return (
    <div className="password-strength">
      <div className="strength-bar">
        <div className="strength-fill" style={{ width, background: color }} />
      </div>
      <div className="strength-text" style={{ color }}>{label}</div>
    </div>
  );
}
