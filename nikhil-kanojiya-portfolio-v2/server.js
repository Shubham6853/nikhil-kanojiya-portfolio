require('dotenv').config();
const express = require('express');
const helmet = require('helmet');
const cors = require('cors');
const cookieParser = require('cookie-parser');
const path = require('path');

const authRoutes = require('./routes/authRoutes');
const profileRoutes = require('./routes/profileRoutes');
const projectRoutes = require('./routes/projectRoutes');
const inquiryRoutes = require('./routes/inquiryRoutes');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(helmet({ contentSecurityPolicy: false }));
app.use(cors({ origin: true, credentials: true }));
app.use(cookieParser());
app.use(express.json({ limit: '5mb' }));
app.use(express.static(path.join(__dirname, 'public')));

const ADMIN_PATH = process.env.ADMIN_PATH || '/nk-vault-84x9';
app.get(ADMIN_PATH, (_req, res) => res.sendFile(path.join(__dirname, 'private', 'admin.html')));
app.get('/admin-assets/admin.css', (_req, res) => res.sendFile(path.join(__dirname, 'private', 'admin.css')));
app.get('/admin-assets/admin.js', (_req, res) => res.sendFile(path.join(__dirname, 'private', 'admin.js')));

app.use('/api/auth', authRoutes);
app.use('/api/profile', profileRoutes);
app.use('/api/projects', projectRoutes);
app.use('/api/inquiries', inquiryRoutes);
app.get('/api/health', (_req, res) => res.json({ status: 'ok' }));

app.listen(PORT, () => {
  console.log(`Portfolio running at http://localhost:${PORT} (Admin: http://localhost:${PORT}/admin)`);
});
