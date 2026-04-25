const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const router = express.Router();

const JWT_SECRET = process.env.JWT_SECRET || 'iam-university-jwt-secret-2024';
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '24h';

/**
 * POST /api/auth/login
 * Body: { email, password, users }
 * users = array from frontend LocalStorage (includes hashed passwords)
 */
router.post('/login', async (req, res) => {
  try {
    const { email, password, users } = req.body;
    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required' });
    }

    const trimmedEmail = email.trim();
    const trimmedPassword = password.trim();

    let userList = users && Array.isArray(users) ? users : [];
    
    // Fallback if frontend sends empty array or if testing via Postman
    if (userList.length === 0) {
      userList = [{
        id: 'ADM202400000',
        email: 'mohamed.laaraf@etu.univ-batna2.dz',
        password: 'Admin@1234',
        role: 'admin',
        userType: 'admin',
        authLevel: 'L4',
        isFirstLogin: true,
        mfa: { otpEnabled: true, securityQuestions: [] }
      }];
    }

    const user = userList.find(
      (u) => u.email && u.email.toLowerCase() === trimmedEmail.toLowerCase()
    );

    console.log('Login attempt:', { email: trimmedEmail, password: trimmedPassword, usersCount: userList.length, userFound: !!user });

    if (!user) {
      console.log('User not found in users array');
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    // Check lockout
    if (user.lockedUntil && new Date(user.lockedUntil) > new Date()) {
      const lockMinutes = Math.ceil((new Date(user.lockedUntil) - new Date()) / 60000);
      console.log('Account locked');
      return res.status(423).json({
        error: 'Account locked',
        locked: true,
        lockMinutes,
        userId: user.id,
      });
    }

    // Check password - try bcrypt first, then plain text comparison for dev
    let passwordValid = false;
    console.log('--- DEBUG PASSWORDS ---');
    console.log('Incoming password:', password);
    console.log('Stored user.password:', user.password);
    console.log('Starts with $2x$:', user.password && user.password.startsWith('$2'));
    
    if (user.password && user.password.startsWith('$2')) {
      passwordValid = await bcrypt.compare(trimmedPassword, user.password);
      console.log('bcrypt.compare result:', passwordValid);
    } else {
      passwordValid = trimmedPassword === user.password;
      console.log('plain text compare result:', passwordValid);
    }
    console.log('Final Password valid:', passwordValid);
    console.log('-----------------------');

    if (!passwordValid) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    // Check if MFA is required
    let levelVal = typeof user.authLevel === 'string' 
      ? parseInt(user.authLevel.replace('L', ''), 10) 
      : (user.authLevel || 1);
      
    if (user.role === 'admin' || user.userType === 'admin') {
      levelVal = 4;
    }
      
    if (levelVal >= 2) {
      return res.json({
        requireMFA: true,
        mfaLevel: levelVal,
        authLevel: `L${levelVal}`,
        userId: user.id,
        user: { ...user, password: undefined },
        isFirstLogin: user.isFirstLogin || false,
      });
    }

    // Generate JWT token
    const token = jwt.sign(
      {
        userId: user.id,
        email: user.email,
        userType: user.userType || user.role,
        authLevel: user.authLevel,
      },
      JWT_SECRET,
      { expiresIn: JWT_EXPIRES_IN }
    );

    // Remove password from response
    const safeUser = { ...user };
    delete safeUser.password;

    res.json({ 
      token, 
      user: safeUser,
      isFirstLogin: user.isFirstLogin || false
    });
  } catch (err) {
    console.error('Login error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

/**
 * POST /api/auth/hash-password
 * Body: { password }
 * Returns bcrypt hashed password
 */
router.post('/hash-password', async (req, res) => {
  try {
    const { password } = req.body;
    if (!password) {
      return res.status(400).json({ error: 'Password is required' });
    }
    const salt = await bcrypt.genSalt(10);
    const hash = await bcrypt.hash(password, salt);
    res.json({ hash });
  } catch (err) {
    console.error('Hash password error:', err);
    res.status(500).json({ error: 'Failed to hash password' });
  }
});

/**
 * POST /api/auth/check-password-history
 * Body: { password, history }
 * Returns { reused: boolean }
 */
router.post('/check-password-history', async (req, res) => {
  try {
    const { password, history } = req.body;
    if (!password || !history || !Array.isArray(history)) {
      return res.status(400).json({ error: 'Password and history array are required' });
    }

    let reused = false;
    for (const hash of history) {
      if (hash && hash.startsWith('$2')) {
        const match = await bcrypt.compare(password, hash);
        if (match) {
          reused = true;
          break;
        }
      } else if (hash === password) { // plain text fallback
        reused = true;
        break;
      }
    }

    res.json({ reused });
  } catch (err) {
    console.error('Check history error:', err);
    res.status(500).json({ error: 'Failed to check password history' });
  }
});

module.exports = router;
