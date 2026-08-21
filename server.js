/**
 * Local development server for Songket
 * Runs Node.js APIs (products, groups) + Python proxy
 */

const express = require('express');
const httpProxy = require('express-http-proxy');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = 8000;

// Middleware
app.use(express.json());

// ─────────────────────────────────────────────────────────────────
// DATABASE SETUP
// ─────────────────────────────────────────────────────────────────

const DB_PATH = path.join(__dirname, 'songket-db.json');

function initDB() {
  if (!fs.existsSync(DB_PATH)) {
    const defaultDB = {
      products: [
        { id: 1, name: 'Premium Protection', price: 5, category: 'subscription', description: 'Protect up to 5 groups' },
        { id: 2, name: 'Business Suite', price: 15, category: 'subscription', description: 'Protect up to 20 groups' },
      ],
      groups: []
    };
    fs.writeFileSync(DB_PATH, JSON.stringify(defaultDB, null, 2));
    console.log('✅ Database initialized:', DB_PATH);
  }
}

function getDB() {
  try {
    return JSON.parse(fs.readFileSync(DB_PATH, 'utf-8'));
  } catch {
    return { products: [], groups: [] };
  }
}

function saveDB(data) {
  fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2));
}

// ─────────────────────────────────────────────────────────────────
// PRODUCTS API (Node.js)
// ─────────────────────────────────────────────────────────────────

// GET /api/products - List all products
app.get('/api/products', (req, res) => {
  const userId = req.query.userId;

  if (userId) {
    // Get user's groups
    const db = getDB();
    const userGroups = db.groups.filter(g => g.userId === parseInt(userId));
    console.log(`📋 GET /api/products?userId=${userId} → ${userGroups.length} groups`);
    return res.json({ ok: true, data: userGroups });
  }

  // Get all products
  const db = getDB();
  console.log(`📦 GET /api/products → ${db.products.length} products`);
  res.json({ ok: true, data: db.products });
});

// POST /api/products - Create new group
app.post('/api/products', (req, res) => {
  const { userId, groupName } = req.body;

  if (!userId || !groupName) {
    return res.status(400).json({ ok: false, error: 'Missing userId or groupName' });
  }

  const db = getDB();
  const newGroup = {
    id: Date.now(),
    userId: parseInt(userId),
    name: groupName,
    createdAt: new Date().toISOString(),
    members: 0,
    status: 'active'
  };

  db.groups.push(newGroup);
  saveDB(db);

  console.log(`➕ POST /api/products → Created group "${groupName}" for user ${userId}`);
  res.status(201).json({ ok: true, data: newGroup });
});

// ─────────────────────────────────────────────────────────────────
// GROUPS API (Node.js)
// ─────────────────────────────────────────────────────────────────

// GET /api/groups?id=123 - Get group details
app.get('/api/groups', (req, res) => {
  const groupId = parseInt(req.query.id);

  if (!groupId) {
    return res.status(400).json({ ok: false, error: 'Missing group id' });
  }

  const db = getDB();
  const group = db.groups.find(g => g.id === groupId);

  if (!group) {
    return res.status(404).json({ ok: false, error: 'Group not found' });
  }

  console.log(`📄 GET /api/groups?id=${groupId} → Found "${group.name}"`);
  res.json({ ok: true, data: group });
});

// PUT /api/groups?id=123 - Update group
app.put('/api/groups', (req, res) => {
  const groupId = parseInt(req.query.id);

  if (!groupId) {
    return res.status(400).json({ ok: false, error: 'Missing group id' });
  }

  const db = getDB();
  const idx = db.groups.findIndex(g => g.id === groupId);

  if (idx === -1) {
    return res.status(404).json({ ok: false, error: 'Group not found' });
  }

  db.groups[idx] = { ...db.groups[idx], ...req.body };
  saveDB(db);

  console.log(`✏️ PUT /api/groups?id=${groupId} → Updated`);
  res.json({ ok: true, data: db.groups[idx] });
});

// DELETE /api/groups?id=123 - Delete group
app.delete('/api/groups', (req, res) => {
  const groupId = parseInt(req.query.id);

  if (!groupId) {
    return res.status(400).json({ ok: false, error: 'Missing group id' });
  }

  const db = getDB();
  const before = db.groups.length;
  db.groups = db.groups.filter(g => g.id !== groupId);
  saveDB(db);

  if (db.groups.length === before) {
    return res.status(404).json({ ok: false, error: 'Group not found' });
  }

  console.log(`🗑️ DELETE /api/groups?id=${groupId} → Deleted`);
  res.json({ ok: true, message: 'Group deleted' });
});

// ─────────────────────────────────────────────────────────────────
// PYTHON PROXY - Forward /api/webapp to Python backend
// ─────────────────────────────────────────────────────────────────

app.use('/api/webapp', httpProxy('http://127.0.0.1:8001', {
  proxyReqPathResolver: (req) => '/api/webapp'
}));

// ─────────────────────────────────────────────────────────────────
// HEALTH CHECK
// ─────────────────────────────────────────────────────────────────

app.get('/health', (req, res) => {
  res.json({ ok: true, message: 'Songket development server running' });
});

// ─────────────────────────────────────────────────────────────────
// START SERVER
// ─────────────────────────────────────────────────────────────────

initDB();

app.listen(PORT, () => {
  console.log('\n╔════════════════════════════════════════════════════════╗');
  console.log('║     🛡️  SONGKET LOCAL DEVELOPMENT SERVER 🛡️          ║');
  console.log('╚════════════════════════════════════════════════════════╝\n');
  console.log(`📡 Server running on http://127.0.0.1:${PORT}\n`);
  console.log('Available endpoints:\n');
  console.log('  Products API (Node.js):');
  console.log('    GET  /api/products                  → List all products');
  console.log('    GET  /api/products?userId=123       → Get user\\'s groups');
  console.log('    POST /api/products                  → Create group\n');
  console.log('  Groups API (Node.js):');
  console.log('    GET  /api/groups?id=123             → Get group details');
  console.log('    PUT  /api/groups?id=123             → Update group');
  console.log('    DELETE /api/groups?id=123           → Delete group\n');
  console.log('  Dashboard API (Python proxy):');
  console.log('    POST /api/webapp                    → Get dashboard data\n');
  console.log(`📁 Database: ${DB_PATH}\n`);
  console.log('─────────────────────────────────────────────────────────\n');
});