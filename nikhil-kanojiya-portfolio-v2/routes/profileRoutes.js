const express = require('express');
const router = express.Router();
const { requireAdmin } = require('../config/auth');
const { readJson, writeJson, PATHS } = require('../utils/db');

router.get('/', (_req, res) => res.json(readJson(PATHS.contact, {})));

router.put('/', requireAdmin, (req, res) => {
  const current = readJson(PATHS.contact, {});
  const body = req.body || {};
  const updated = {
    ...current,
    availability: body.availability ?? current.availability,
    email: body.email ?? current.email,
    whatsapp: body.whatsapp ?? current.whatsapp,
    location: body.location ?? current.location,
    socials: {
      behance: body.socials?.behance ?? current.socials?.behance ?? '',
      instagram: body.socials?.instagram ?? current.socials?.instagram ?? '',
      linkedin: body.socials?.linkedin ?? current.socials?.linkedin ?? ''
    }
  };
  writeJson(PATHS.contact, updated);
  res.json(updated);
});

module.exports = router;
