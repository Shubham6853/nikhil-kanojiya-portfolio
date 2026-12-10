const express = require('express');
const router = express.Router();
const { requireAdmin } = require('../config/auth');
const upload = require('../middleware/upload');
const { readJson, writeJson, PATHS } = require('../utils/db');

// GET /api/projects?page=1&limit=12&category=All&tool=All&q=&featuredOnly=false
router.get('/', (req, res) => {
  const all = readJson(PATHS.projects, []);
  const page = Math.max(1, parseInt(req.query.page, 10) || 1);
  const limit = Math.min(60, Math.max(1, parseInt(req.query.limit, 10) || 12));
  const category = req.query.category || 'All';
  const tool = req.query.tool || 'All';
  const q = String(req.query.q || '').trim().toLowerCase();
  const featuredOnly = req.query.featuredOnly === 'true';

  // Category counts across full catalog
  const categoryCounts = { All: all.length };
  all.forEach(p => {
    categoryCounts[p.category] = (categoryCounts[p.category] || 0) + 1;
  });

  const filtered = all.filter(p => {
    if (featuredOnly && !p.featured) return false;
    if (category !== 'All' && p.category !== category) return false;
    if (tool !== 'All' && !(p.tools || []).includes(tool)) return false;
    if (q && !(p.title.toLowerCase().includes(q) || p.category.toLowerCase().includes(q) || (p.brief || '').toLowerCase().includes(q))) return false;
    return true;
  });

  const start = (page - 1) * limit;
  const items = filtered.slice(start, start + limit);

  res.json({
    items,
    featuredHero: all.filter(p => p.featured).slice(0, 3),
    totalAll: all.length,
    totalFiltered: filtered.length,
    page,
    limit,
    hasMore: start + items.length < filtered.length,
    categoryCounts
  });
});

// Single Case Study Upload (1–10 slides in one project)
router.post('/', requireAdmin, upload.array('images', 10), (req, res) => {
  const files = (req.files || []).map(f => `/uploads/${f.filename}`);
  if (!req.body.title || !files.length) {
    return res.status(400).json({ error: 'Title and at least one image are required' });
  }
  const projects = readJson(PATHS.projects, []);
  const tools = typeof req.body.tools === 'string'
    ? req.body.tools.split(',').map(s => s.trim()).filter(Boolean)
    : ['Photoshop'];

  const project = {
    id: 'proj-' + Date.now(),
    title: req.body.title.trim(),
    category: req.body.category || 'Brand Identity',
    tools,
    year: String(new Date().getFullYear()),
    featured: req.body.featured === 'true' || req.body.featured === true,
    likes: 0,
    image: files[0],
    gallery: files,
    brief: req.body.brief || '',
    approach: req.body.approach || '',
    deliverables: ['Final Artwork', 'High-Res Export']
  };
  projects.unshift(project);
  writeJson(PATHS.projects, projects);
  res.status(201).json(project);
});

// Bulk Upload (Upload up to 30 separate projects in one batch — built for 200+ works!)
router.post('/bulk', requireAdmin, upload.array('images', 30), (req, res) => {
  const files = req.files || [];
  if (!files.length) return res.status(400).json({ error: 'Select at least one image' });

  const projects = readJson(PATHS.projects, []);
  const category = req.body.category || 'Social Media';
  const tools = typeof req.body.tools === 'string'
    ? req.body.tools.split(',').map(s => s.trim()).filter(Boolean)
    : ['Photoshop'];
  const prefix = (req.body.titlePrefix || '').trim();

  const created = files.map((file, idx) => {
    const cleanName = file.originalname.replace(/\.[^.]+$/, '').replace(/[-_]+/g, ' ').trim();
    const url = `/uploads/${file.filename}`;
    return {
      id: `proj-${Date.now()}-${idx}`,
      title: prefix ? `${prefix} — ${cleanName}` : (cleanName || `${category} Design ${idx + 1}`),
      category,
      tools,
      year: String(new Date().getFullYear()),
      featured: false,
      likes: 0,
      image: url,
      gallery: [url],
      brief: req.body.brief || `${category} visual created in ${tools.join(', ')}.`,
      approach: 'Designed with balanced typography, color hierarchy, and production-ready export specs.',
      deliverables: ['High-Res Export']
    };
  });

  projects.unshift(...created);
  writeJson(PATHS.projects, projects);
  res.status(201).json({ count: created.length, items: created });
});

router.patch('/:id/like', (req, res) => {
  const projects = readJson(PATHS.projects, []);
  const item = projects.find(p => p.id === req.params.id);
  if (!item) return res.status(404).json({ error: 'Project not found' });
  item.likes = (item.likes || 0) + 1;
  writeJson(PATHS.projects, projects);
  res.json(item);
});

router.patch('/:id/feature', requireAdmin, (req, res) => {
  const projects = readJson(PATHS.projects, []);
  const item = projects.find(p => p.id === req.params.id);
  if (!item) return res.status(404).json({ error: 'Project not found' });
  item.featured = !item.featured;
  writeJson(PATHS.projects, projects);
  res.json(item);
});

router.delete('/:id', requireAdmin, (req, res) => {
  const projects = readJson(PATHS.projects, []).filter(p => p.id !== req.params.id);
  writeJson(PATHS.projects, projects);
  res.json({ deleted: true });
});

module.exports = router;
