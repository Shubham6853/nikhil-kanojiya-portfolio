const express = require('express');
const router = express.Router();
const { verifyAdminPassword, issueAuthCookie, clearAuthCookie, requireAdmin } = require('../config/auth');
const { loginLimiter } = require('../middleware/rateLimiters');

router.post('/login', loginLimiter, async (req, res) => {
  try {
    const valid = await verifyAdminPassword(req.body && req.body.password);
    if (!valid) return res.status(401).json({ error: 'Invalid credentials' });
    issueAuthCookie(res);
    return res.json({ authenticated: true });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

router.post('/logout', (_req, res) => {
  clearAuthCookie(res);
  res.json({ ok: true });
});

router.get('/me', requireAdmin, (_req, res) => res.json({ authenticated: true }));

module.exports = router;
