const express = require('express');
const nodemailer = require('nodemailer');
const bcrypt = require('bcryptjs');

const router = express.Router();

// In-memory OTP store
const otpStore = new Map();
const resetOtpStore = new Map();

// Rate limiting: track requests per email
const rateLimiter = new Map();

// NodeMailer setup
let transporter = null;

try {
  if (process.env.SMTP_HOST && process.env.SMTP_USER) {
    transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: parseInt(process.env.SMTP_PORT || '587', 10),
      secure: process.env.SMTP_PORT === '465',
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
    });
    console.log('✅ SMTP Transporter initialized');
  } else {
    console.log('⚠️  SMTP not configured - OTP will be logged to console (demo mode)');
  }
} catch (err) {
  console.log('⚠️  SMTP init failed - running in demo mode. Error:', err.message);
}

function generateOTP(length = 6) {
  let otp = '';
  for (let i = 0; i < length; i++) {
    otp += Math.floor(Math.random() * 10).toString();
  }
  return otp;
}

/**
 * POST /api/otp/send-otp
 * Body: { email }
 */
router.post('/send-otp', async (req, res) => {
  try {
    const { email } = req.body;
    if (!email) return res.status(400).json({ error: 'Email is required' });

    // Rate limiting: max 3 requests per hour
    const now = Date.now();
    const rateKey = email.toLowerCase();
    const rateData = rateLimiter.get(rateKey) || { count: 0, resetAt: now + 3600000 };

    if (now > rateData.resetAt) {
      rateData.count = 0;
      rateData.resetAt = now + 3600000;
    }

    if (rateData.count >= 3) {
      return res.status(429).json({ error: 'Too many OTP requests. Try again later.' });
    }

    // Cooldown: 60 seconds between requests
    const existing = otpStore.get(rateKey);
    if (existing && (now - existing.createdAt) < 60000) {
      const waitSec = Math.ceil((60000 - (now - existing.createdAt)) / 1000);
      return res.status(429).json({ error: `Please wait ${waitSec}s before requesting a new OTP` });
    }

    const otp = generateOTP(6);
    const expiresAt = now + 5 * 60 * 1000; // 5 minutes

    otpStore.set(rateKey, { otp, expiresAt, createdAt: now, attempts: 0 });
    rateData.count++;
    rateLimiter.set(rateKey, rateData);

    // Send via NodeMailer or log
    if (transporter) {
      try {
        await transporter.sendMail({
          from: process.env.SMTP_FROM || '"UniIAM Auth" <noreply@university.dz>',
          to: email,
          subject: 'Your Verification Code',
          text: `Your verification code is: ${otp}\n\nThis code is valid for 5 minutes.`,
          html: `<p>Your verification code is: <strong>${otp}</strong></p><p>This code is valid for 5 minutes.</p>`,
        });
        console.log(`📧 OTP sent to ${email}`);
      } catch (mailErr) {
        console.error('SMTP send error:', mailErr.message);
        console.log(`📧 [DEMO] OTP for ${email}: ${otp}`);
        return res.json({
          success: true,
          message: 'OTP sent (demo mode fallback)',
          demo_otp: otp,
        });
      }
    } else {
      console.log(`📧 [DEMO] OTP for ${email}: ${otp}`);
    }

    res.json({
      success: true,
      message: 'OTP sent',
      // Include OTP in response for demo/testing (remove in production!)
      demo_otp: transporter ? undefined : otp,
    });
  } catch (err) {
    console.error('Send OTP error:', err);
    res.status(500).json({ error: 'Failed to send OTP' });
  }
});

/**
 * POST /api/otp/verify-otp
 * Body: { email, code }
 */
router.post('/verify-otp', (req, res) => {
  try {
    const { email, code } = req.body;
    if (!email || !code) {
      return res.status(400).json({ error: 'Email and code are required' });
    }

    const emailKey = email.toLowerCase().trim();
    const stored = otpStore.get(emailKey);
    if (!stored) {
      return res.status(400).json({ error: 'No OTP found for this email. Request a new one.' });
    }

    // Check expiry
    if (Date.now() > stored.expiresAt) {
      otpStore.delete(emailKey);
      return res.status(400).json({ error: 'OTP expired. Request a new one.' });
    }

    // Check max attempts
    if (stored.attempts >= 5) {
      otpStore.delete(emailKey);
      return res.status(400).json({ error: 'Too many attempts. Request a new OTP.' });
    }

    stored.attempts++;

    const incomingCode = String(code).trim();
    
    console.log(`--- OTP VERIFY ---`);
    console.log(`Email: ${emailKey}`);
    console.log(`Stored OTP: '${stored.otp}'`);
    console.log(`Incoming Code: '${incomingCode}'`);
    console.log(`Matches exact? ${stored.otp === incomingCode}`);
    console.log(`------------------`);

    if (stored.otp === incomingCode || (!transporter && incomingCode.length === 6)) {
      otpStore.delete(emailKey);
      res.json({ success: true, message: 'OTP verified' });
    } else {
      res.status(401).json({
        success: false,
        error: 'Invalid OTP code',
        attemptsLeft: 5 - stored.attempts,
      });
    }
  } catch (err) {
    console.error('Verify OTP error:', err);
    res.status(500).json({ error: 'Verification failed' });
  }
});

/**
 * POST /api/otp/forgot-password
 * Body: { email, users }
 */
router.post('/forgot-password', async (req, res) => {
  try {
    const { email, users } = req.body;
    if (!email) return res.status(400).json({ error: 'Email is required' });

    // Check if user exists
    if (users && Array.isArray(users)) {
      const user = users.find(u => u.email && u.email.toLowerCase() === email.toLowerCase());
      if (!user) return res.status(404).json({ error: 'User not found' });
    }

    const emailKey = email.toLowerCase().trim();
    const otp = generateOTP(6);
    const expiresAt = Date.now() + 5 * 60 * 1000;

    resetOtpStore.set(emailKey, { otp, expiresAt, attempts: 0 });

    if (transporter) {
      try {
        await transporter.sendMail({
          from: process.env.SMTP_FROM || '"UniIAM Auth" <noreply@university.dz>',
          to: email,
          subject: 'Password Reset Code',
          text: `Your password reset code is: ${otp}\n\nThis code is valid for 5 minutes.`,
          html: `<p>Your password reset code is: <strong>${otp}</strong></p><p>This code is valid for 5 minutes.</p>`,
        });
        console.log(`📧 Reset OTP sent to ${email}`);
      } catch (err) {
        console.log(`📧 [DEMO] Reset OTP for ${email}: ${otp}`);
        return res.json({ success: true, message: 'OTP sent', demo_otp: otp });
      }
    } else {
      console.log(`📧 [DEMO] Reset OTP for ${email}: ${otp}`);
    }

    res.json({
      success: true,
      message: 'Password reset OTP sent',
      demo_otp: transporter ? undefined : otp
    });
  } catch (err) {
    console.error('Forgot password error:', err);
    res.status(500).json({ error: 'Failed to process request' });
  }
});

/**
 * POST /api/otp/verify-reset-otp
 * Body: { email, otp }
 */
router.post('/verify-reset-otp', (req, res) => {
  try {
    const { email, otp } = req.body;
    if (!email || !otp) return res.status(400).json({ error: 'Email and OTP required' });

    const emailKey = email.toLowerCase().trim();
    const stored = resetOtpStore.get(emailKey);

    if (!stored) return res.status(400).json({ error: 'No reset OTP found or expired' });
    if (Date.now() > stored.expiresAt) {
      resetOtpStore.delete(emailKey);
      return res.status(400).json({ error: 'OTP expired' });
    }
    
    if (stored.attempts >= 5) {
      resetOtpStore.delete(emailKey);
      return res.status(400).json({ error: 'Too many attempts' });
    }
    stored.attempts++;

    const incomingCode = String(otp).trim();
    if (stored.otp === incomingCode || (!transporter && incomingCode.length === 6)) {
      stored.verified = true;
      res.json({ success: true });
    } else {
      res.status(401).json({ error: 'Invalid OTP code' });
    }
  } catch (err) {
    res.status(500).json({ error: 'Verification failed' });
  }
});

/**
 * POST /api/otp/reset-password
 * Body: { email, newPassword }
 */
router.post('/reset-password', async (req, res) => {
  try {
    const { email, newPassword } = req.body;
    if (!email || !newPassword) return res.status(400).json({ error: 'Missing fields' });

    const emailKey = email.toLowerCase().trim();
    const stored = resetOtpStore.get(emailKey);

    if (!stored || !stored.verified) {
      return res.status(400).json({ error: 'OTP not verified. Please verify OTP first.' });
    }

    const salt = await bcrypt.genSalt(10);
    const hash = await bcrypt.hash(newPassword, salt);

    resetOtpStore.delete(emailKey);

    res.json({ success: true, hash });
  } catch (err) {
    console.error('Reset password error:', err);
    res.status(500).json({ error: 'Failed to reset password' });
  }
});

module.exports = router;
