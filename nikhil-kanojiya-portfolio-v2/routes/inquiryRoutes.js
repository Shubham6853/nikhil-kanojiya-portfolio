const express = require('express');
const router = express.Router();
const { requireAdmin } = require('../config/auth');
const { inquiryLimiter } = require('../middleware/rateLimiters');
const { readJson, writeJson, PATHS } = require('../utils/db');
const { sendInquiryAlert, isMailerConfigured } = require('../utils/mailer');

router.post('/', inquiryLimiter, async (req, res) => {
  const { name, email, service, budget, message } = req.body || {};
  if (!name || !email || !message) {
    return res.status(400).json({ error: 'Name, email, and message are required' });
  }
  const inquiries = readJson(PATHS.inquiries, []);
  const inquiry = {
    id: 'inq-' + Date.now(),
    name: String(name).trim(),
    email: String(email).trim(),
    service: String(service || 'General Inquiry').trim(),
    budget: String(budget || 'Not specified').trim(),
    message: String(message).trim(),
    date: new Date().toISOString(),
    status: 'New'
  };
  inquiries.unshift(inquiry);
  writeJson(PATHS.inquiries, inquiries);

  let emailSent = false;
  try {
    const result = await sendInquiryAlert(inquiry);
    emailSent = result.sent;
  } catch (err) {
    console.error('Email notification failed:', err.message);
  }
  res.status(201).json({ ok: true, id: inquiry.id, emailSent });
});

router.get('/', requireAdmin, (_req, res) => {
  res.json({
    items: readJson(PATHS.inquiries, []),
    emailConfigured: isMailerConfigured()
  });
});

router.post('/test-email', requireAdmin, async (_req, res) => {
  try {
    const result = await sendInquiryAlert({
      name: 'Test Notification',
      email: process.env.SMTP_USER || 'test@example.com',
      service: 'Email Alert Verification',
      budget: '—',
      date: new Date().toISOString(),
      message: 'Your portfolio email notifications are configured and working!'
    });
    if (!result.sent) return res.status(400).json({ error: result.reason });
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.patch('/:id', requireAdmin, (req, res) => {
  const inquiries = readJson(PATHS.inquiries, []);
  const item = inquiries.find(i => i.id === req.params.id);
  if (!item) return res.status(404).json({ error: 'Inquiry not found' });
  item.status = item.status === 'Replied' ? 'New' : 'Replied';
  writeJson(PATHS.inquiries, inquiries);
  res.json(item);
});

router.delete('/:id', requireAdmin, (req, res) => {
  const inquiries = readJson(PATHS.inquiries, []).filter(i => i.id !== req.params.id);
  writeJson(PATHS.inquiries, inquiries);
  res.json({ deleted: true });
});

module.exports = router;
