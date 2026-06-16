// ============================================================
//  BlogVerse — Express.js Backend Server
// ============================================================

const express = require('express');
const cors = require('cors');
const path = require('path');
require('dotenv').config();

const connectDB = require('./config/db');

const app = express();
const PORT = process.env.PORT || 3000;

// Connect to MongoDB
connectDB();

// ── Middleware ───────────────────────────────────────────────

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ── Serve Static Frontend Files ─────────────────────────────

app.use(express.static(path.join(__dirname, '..', 'frontend')));

// ── API Routes (Phase 2 & 5) ───────────────────────────────────
app.use('/api/blogs', require('./routes/blogs'));
app.use('/api/auth', require('./routes/auth'));

// Seed initial data for testing
const blogController = require('./controllers/blogController');
blogController.seedInitialData();

const User = require('./models/User');
const bcrypt = require('bcryptjs');
(async () => {
  const adminExists = await User.findOne({ email: 'admin@blogverse.com' });
  if (!adminExists) {
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash('admin123', salt);
    await User.create({
      username: 'Admin',
      email: 'admin@blogverse.com',
      password: hashedPassword,
      role: 'admin'
    });
    console.log('👑 Admin user created (admin@blogverse.com / admin123)');
  }
})();

// ── HTML Routes ─────────────────────────────────────────────

app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, '..', 'frontend', 'index.html'));
});

// Fallback: serve index.html for any unmatched route so
// direct-linking to /blog.html?id=... still works.
app.get('*', (req, res) => {
  const requestedFile = path.join(__dirname, '..', 'frontend', req.path);
  res.sendFile(requestedFile, (err) => {
    if (err) {
      res.sendFile(path.join(__dirname, '..', 'frontend', 'index.html'));
    }
  });
});

// ── Start Server ────────────────────────────────────────────

app.listen(PORT, () => {
  console.log('\n🚀 BlogVerse Server running on http://localhost:' + PORT);
  console.log('📝 Open your browser and visit http://localhost:' + PORT + '\n');
});
