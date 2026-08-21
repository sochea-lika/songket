/**
 * Groups API - Node.js handler for Vercel
 * Manages user groups and admin access
 */

const fs = require('fs');
const path = require('path');

const DB_PATH = '/tmp/songket-db.json';

function ensureDB() {
  if (!fs.existsSync(DB_PATH)) {
    const defaultDB = {
      products: [],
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

function getGroupById(groupId) {
  const db = readDB();
  return db.groups.find(g => g.id === parseInt(groupId));
}

function updateGroup(groupId, updates) {
  const db = readDB();
  const idx = db.groups.findIndex(g => g.id === parseInt(groupId));
  if (idx !== -1) {
    db.groups[idx] = { ...db.groups[idx], ...updates };
    writeDB(db);
    return db.groups[idx];
  }
  return null;
}

function deleteGroup(groupId) {
  const db = readDB();
  db.groups = db.groups.filter(g => g.id !== parseInt(groupId));
  writeDB(db);
  return true;
}

module.exports = async (req, res) => {
  res.setHeader('Content-Type', 'application/json');
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  try {
    const url = new URL(req.url, 'http://localhost');
    const groupId = url.searchParams.get('id');

    if (req.method === 'GET' && groupId) {
      const group = getGroupById(groupId);
      return group
        ? res.status(200).json({ ok: true, data: group })
        : res.status(404).json({ ok: false, error: 'Group not found' });
    }

    if (req.method === 'PUT' && groupId) {
      let body = '';
      await new Promise((resolve) => {
        req.on('data', chunk => (body += chunk));
        req.on('end', resolve);
      });
      const updates = JSON.parse(body);
      const updated = updateGroup(groupId, updates);
      return updated
        ? res.status(200).json({ ok: true, data: updated })
        : res.status(404).json({ ok: false, error: 'Group not found' });
    }

    if (req.method === 'DELETE' && groupId) {
      deleteGroup(groupId);
      return res.status(200).json({ ok: true, message: 'Group deleted' });
    }

    return res.status(400).json({ ok: false, error: 'Invalid request' });
  } catch (error) {
    console.error('Groups API error:', error);
    return res.status(500).json({ ok: false, error: error.message });
  }
};
