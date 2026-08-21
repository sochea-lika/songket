/**
 * Product API - Node.js handler for Vercel
 * Stores products in JSON database
 */

const fs = require('fs');
const path = require('path');

const DB_PATH = '/tmp/songket-db.json';

function ensureDB() {
  if (!fs.existsSync(DB_PATH)) {
    const defaultDB = {
      products: [
        { id: 1, name: 'Premium Protection', price: 5, category: 'subscription', description: 'Protect up to 5 groups' },
        { id: 2, name: 'Business Suite', price: 15, category: 'subscription', description: 'Protect up to 20 groups' },
      ],
      groups: []
    };
    fs.writeFileSync(DB_PATH, JSON.stringify(defaultDB, null, 2));
  }
}

function readDB() {
  ensureDB();
  return JSON.parse(fs.readFileSync(DB_PATH, 'utf-8'));
}

function writeDB(data) {
  fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2));
}

function getProducts() {
  const db = readDB();
  return db.products;
}

function addGroup(userId, groupName) {
  const db = readDB();
  const newGroup = {
    id: Date.now(),
    userId,
    name: groupName,
    createdAt: new Date().toISOString(),
    members: 0,
    status: 'active'
  };
  db.groups.push(newGroup);
  writeDB(db);
  return newGroup;
}

function getUserGroups(userId) {
  const db = readDB();
  return db.groups.filter(g => g.userId === userId);
}

module.exports = async (req, res) => {
  res.setHeader('Content-Type', 'application/json');
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  try {
    if (req.method === 'GET') {
      // GET /api/products - list all products
      if (req.url === '/api/products' || req.url === '/api/products?') {
        return res.status(200).json({ ok: true, data: getProducts() });
      }
      // GET /api/products?userId=123 - user's groups
      if (req.url.includes('userId')) {
        const userId = parseInt(new URL(req.url, 'http://localhost').searchParams.get('userId'));
        return res.status(200).json({ ok: true, data: getUserGroups(userId) });
      }
    }

    if (req.method === 'POST') {
      let body = '';
      await new Promise((resolve) => {
        req.on('data', chunk => (body += chunk));
        req.on('end', resolve);
      });
      const payload = JSON.parse(body);

      // POST /api/products - add group
      if (payload.userId && payload.groupName) {
        const newGroup = addGroup(payload.userId, payload.groupName);
        return res.status(201).json({ ok: true, data: newGroup });
      }
    }

    return res.status(400).json({ ok: false, error: 'Invalid request' });
  } catch (error) {
    console.error('Products API error:', error);
    return res.status(500).json({ ok: false, error: error.message });
  }
};
