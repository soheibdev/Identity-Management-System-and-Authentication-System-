import { useState } from 'react';
import { QRCodeSVG } from 'qrcode.react';

export default function TOTPSetup({ qrCodeUrl, secret, onVerify, loading }) {
  const [token, setToken] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    onVerify(token);
  };

  return (
    <div style={{ textAlign: 'center' }}>
      <h3 style={{ marginBottom: 8 }}>Setup Authenticator App</h3>
      <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: 20 }}>
        Scan this QR code with Google Authenticator or similar app
      </p>

      {qrCodeUrl && (
        <div style={{ display: 'inline-block', padding: 16, background: '#fff', borderRadius: 12, border: '1px solid var(--border)', marginBottom: 16 }}>
          <QRCodeSVG value={qrCodeUrl} size={200} />
        </div>
      )}

      <div style={{ margin: '16px 0', fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
        <p>Or enter this key manually:</p>
        <code style={{ display: 'inline-block', marginTop: 4, padding: '6px 12px', background: 'var(--gray-100)', borderRadius: 4, fontFamily: 'monospace', letterSpacing: 2, fontSize: '0.85rem' }}>
          {secret}
        </code>
      </div>

      <form onSubmit={handleSubmit} style={{ maxWidth: 280, margin: '20px auto 0' }}>
        <div className="form-group">
          <label className="form-label">Enter 6-digit code from app</label>
          <input
            type="text"
            className="form-input"
            maxLength={6}
            value={token}
            onChange={(e) => setToken(e.target.value.replace(/\D/g, ''))}
            placeholder="000000"
            style={{ textAlign: 'center', fontSize: '1.3rem', letterSpacing: 8 }}
          />
        </div>
        <button type="submit" className="btn btn-primary" style={{ width: '100%', justifyContent: 'center' }} disabled={token.length !== 6 || loading}>
          {loading ? 'Verifying...' : 'Verify & Enable'}
        </button>
      </form>
    </div>
  );
}
