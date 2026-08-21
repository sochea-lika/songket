# Songket Backend-Frontend Integration Guide

## Overview

This project integrates:
- **Python Backend** (Flask via Vercel) - Security scanning via VirusTotal
- **Node.js APIs** - Product & group management (JSON database)
- **React Frontend** - Telegram Mini App UI

## Local Development

### Setup

```bash
# Install dependencies
npm install
pip install -r requirements.txt
cd frontend && npm install

# Copy environment variables
cp .env.example .env
# Edit .env and add:
# - BOT_TOKEN
# - VT_API_KEY
# - WHITELIST_USER_IDS
# - WEB_APP_URL=http://localhost:5173/
```

### Run Locally

**Terminal 1 - Python Backend:**
```bash
python local_api.py
```
This starts the Python security API on port 8000

**Terminal 2 - Frontend:**
```bash
cd frontend
npm run dev
```
This starts the React dev server on port 5173 with `/api` proxy to localhost:8000

### Test

- Visit http://localhost:5173/ in your browser
- To test admin dashboard, open Mini App from Telegram
- Products API: `curl http://localhost:5173/api/products`
- Groups API: `curl http://localhost:5173/api/products?userId=123`

## File Structure

```
api/
  webapp.py          ← Python: Validates Telegram initData, returns dashboard
  webhook.py         ← Python: Handles messages, scans via VirusTotal
  common.py          ← Python: Shared auth, KV cache, helpers
  products.js        ← NEW: Node.js products API (JSON DB)
  groups.js          ← NEW: Node.js groups API (JSON DB)

frontend/
  src/
    App.tsx          ← Main landing page (unchanged)
    Dashboard.tsx    ← Admin dashboard (unchanged)
    hooks/
      useApi.ts      ← NEW: API hooks for products/groups
    components/
      ProductCard.tsx     ← NEW: Product display card
      GroupList.tsx       ← NEW: Groups management
    pages/
      UserProducts.tsx    ← NEW: User product selection
      AdminDashboard.tsx  ← NEW: Admin group management
```

## API Endpoints

### Products (Node.js)
- `GET /api/products` - List all products
- `GET /api/products?userId=123` - Get user's groups
- `POST /api/products` - Create new group
  ```json
  { "userId": 123, "groupName": "My Group" }
  ```

### Groups (Node.js)
- `GET /api/groups?id=456` - Get group details
- `PUT /api/groups?id=456` - Update group
- `DELETE /api/groups?id=456` - Delete group

### Dashboard (Python - existing)
- `POST /api/webapp` - Get security dashboard data
  ```json
  { "initData": "<telegram_init_data>", "days": 7 }
  ```

## Telegram Mini App Flow

1. User opens bot → `/start` → Opens Mini App
2. Mini App loads from `WEB_APP_URL`
3. Frontend calls `POST /api/webapp` with Telegram `initData`
4. Python backend validates signature, returns user data
5. If whitelisted: show admin dashboard (calls `/api/products?userId=...`)
6. If not whitelisted: show public landing page + product cards

## Deployment to Vercel

### 1. Push to GitHub
```bash
git add .
git commit -m "feat: Node.js product/group APIs"
git push origin fix/backend-frontend-integration
```

### 2. Connect to Vercel
- Go to https://vercel.com/import
- Select your GitHub repo
- Set environment variables:
  - `BOT_TOKEN`
  - `VT_API_KEY`
  - `WHITELIST_USER_IDS`
  - `WEB_APP_URL=https://your-project.vercel.app/`
  - (Optional) `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN`

### 3. Configure Vercel
Your `vercel.json` already handles:
- Python API functions (webhook.py, webapp.py)
- Frontend build (React → /frontend/dist)
- Rewrites (API routes + SPA fallback)

### 4. Register Webhook
```bash
BOT_TOKEN="..." VERCEL_URL="https://your-project.vercel.app" python setup_webhook.py
```

### 5. Register Mini App
```bash
BOT_TOKEN="..." WEB_APP_URL="https://your-project.vercel.app/" python setup_webapp.py
```

## Database (JSON)

Database file: `/tmp/songket-db.json`

Structure:
```json
{
  "products": [
    { "id": 1, "name": "Pro", "price": 5, "category": "subscription", "description": "..." }
  ],
  "groups": [
    { "id": 1, "userId": 123, "name": "My Group", "createdAt": "2026-08-21T...", "members": 10, "status": "active" }
  ]
}
```

## Troubleshooting

### "Cannot GET /api/products"
- Make sure Python backend is running: `python local_api.py`
- Check Vite proxy config in `frontend/vite.config.ts`
- Verify `API_PROXY_TARGET` environment variable

### Mini App shows 401 Unauthorized
- Check `BOT_TOKEN` is correct
- Verify `initData` is being sent from Telegram
- Check `WHITELIST_USER_IDS` includes your Telegram user ID

### Dashboard API returns empty groups
- Ensure `ALLOWED_GROUP_IDS` and `GROUP_HANDLERS_JSON` are set
- Verify bot has admin access to groups
- Check Upstash Redis is configured (or use in-memory fallback)

## Next Steps

1. ✅ Deploy to Vercel
2. ✅ Open Mini App from Telegram bot
3. ✅ Test product selection → creates group
4. ✅ Test admin dashboard (if whitelisted)
5. ✅ Add more products/customize pricing
6. ✅ Connect to actual Telegram groups
7. ✅ Monitor security alerts via VirusTotal
