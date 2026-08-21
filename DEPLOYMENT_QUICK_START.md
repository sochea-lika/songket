# 🚀 Songket Deployment Quick Start

## What's New ✨

✅ **Node.js Product/Group APIs** - Separate from Python security backend
✅ **JSON Database** - Products and user groups stored locally
✅ **Frontend Hooks** - React hooks for products & groups management
✅ **Complete Integration** - Python security bot + Node.js APIs + React frontend
✅ **Ready for Telegram** - Deploy to Vercel and test immediately

---

## 5-Minute Local Test

### 1. Install Dependencies
```bash
npm install
pip install -r requirements.txt
cd frontend && npm install && cd ..
```

### 2. Setup Environment
```bash
cp .env.example .env
# Edit .env - add your BOT_TOKEN, VT_API_KEY, WHITELIST_USER_IDS
```

### 3. Run Backend (Terminal 1)
```bash
python local_api.py
```
✅ Shows: `Local Songket API listening on http://127.0.0.1:8000`

### 4. Run Frontend (Terminal 2)
```bash
cd frontend
npm run dev
```
✅ Shows: `Local: http://localhost:5173/`

### 5. Test APIs
```bash
# Products API (should work immediately)
curl http://localhost:5173/api/products

# Create a group
curl -X POST http://localhost:5173/api/products \
  -H "Content-Type: application/json" \
  -d '{"userId": 123, "groupName": "Test Group"}'

# Get user groups
curl "http://localhost:5173/api/products?userId=123"
```

---

## Vercel Deployment (10 Minutes)

### Step 1: Push to GitHub
```bash
git add .
git commit -m "Ready for Telegram deployment"
git push origin fix/backend-frontend-integration
```

### Step 2: Import to Vercel
1. Go to **https://vercel.com/import**
2. Select your GitHub repo: `sochea-lika/songket`
3. Click **Import**

### Step 3: Set Environment Variables
In Vercel project settings, add:

| Variable | Value | Required |
|----------|-------|----------|
| `BOT_TOKEN` | Your bot token from BotFather | ✅ |
| `VT_API_KEY` | Your VirusTotal API key | ✅ |
| `WHITELIST_USER_IDS` | Your Telegram user ID | ✅ |
| `ALLOWED_GROUP_IDS` | Group IDs to monitor | ✅ |
| `WEB_APP_URL` | `https://your-project.vercel.app/` | ✅ |
| `UPSTASH_REDIS_REST_URL` | (optional) For persistent reports | ❌ |
| `UPSTASH_REDIS_REST_TOKEN` | (optional) For persistent reports | ❌ |

### Step 4: Deploy
Click **Deploy** button → Wait 2-3 minutes → URL appears

### Step 5: Register Webhook
```bash
BOT_TOKEN="your_token" \
VERCEL_URL="https://your-project.vercel.app" \
python setup_webhook.py
```

### Step 6: Register Mini App
```bash
BOT_TOKEN="your_token" \
WEB_APP_URL="https://your-project.vercel.app/" \
python setup_webapp.py
```

### Step 7: Test on Telegram
1. Open Telegram
2. Find your bot: `@YourBotName`
3. Send `/start`
4. Click **Open Security Mini App** button
5. ✅ Should see landing page + products

---

## Project Structure

```
songket/
├── api/
│   ├── webapp.py          ← Python: Dashboard (unchanged)
│   ├── webhook.py         ← Python: Security scanning (unchanged)
│   ├── common.py          ← Python: Auth & helpers (unchanged)
│   ├── products.js        ← NEW: Products & groups API
│   └── groups.js          ← NEW: Group management API
│
├── frontend/
│   ├── src/
│   │   ├── App.tsx            ← Landing page
│   │   ├── Dashboard.tsx       ← Admin dashboard
│   │   ├── hooks/
│   │   │   └── useApi.ts       ← NEW: API hooks
│   │   ├── components/
│   │   │   ├── ProductCard.tsx ← NEW: Product UI
│   │   │   └── GroupList.tsx   ← NEW: Groups UI
│   │   └── pages/
│   │       ├── UserProducts.tsx    ← NEW: Products page
│   │       └── AdminDashboard.tsx  ← NEW: Admin groups page
│   ├── package.json
│   └── vite.config.ts
│
├── .env.example
├── requirements.txt
├── vercel.json
├── INTEGRATION_GUIDE.md
└── DEPLOYMENT_QUICK_START.md (this file)
```

---

## API Endpoints

### Products API (Node.js)
```bash
# List all products
GET /api/products

# Get user's groups
GET /api/products?userId=123

# Create new group
POST /api/products
Content-Type: application/json
{ "userId": 123, "groupName": "My Group" }
```

### Groups API (Node.js)
```bash
# Get group details
GET /api/groups?id=456

# Update group
PUT /api/groups?id=456
{ "members": 50 }

# Delete group
DELETE /api/groups?id=456
```

### Dashboard API (Python - existing)
```bash
# Get security dashboard
POST /api/webapp
Content-Type: application/json
{ "initData": "<telegram_init_data>", "days": 7 }
```

---

## Telegram User Flow

### Non-Whitelisted User
1. Opens bot `/start`
2. Clicks "Open Security Mini App"
3. Sees landing page + pricing + products
4. Can select products (creates groups in JSON DB)
5. ❌ Cannot see admin dashboard

### Whitelisted Admin
1. Opens bot `/start`
2. Clicks "Open Security Mini App"
3. Sees landing page + pricing + admin dashboard tab
4. Can view all their groups
5. Can see 7-day security reports
6. Can manage group settings

---

## Troubleshooting

### "Cannot GET /api/products"
- ✅ Python backend running? Check terminal 1: `python local_api.py`
- ✅ Frontend proxy configured? Check `frontend/vite.config.ts`
- ✅ Correct port? Backend: 8000, Frontend: 5173

### Mini App shows "Connection problem"
- ✅ Is `BOT_TOKEN` correct in `.env`?
- ✅ Is bot in Telegram groups you're testing?
- ✅ Check `ALLOWED_GROUP_IDS` includes your groups

### Dashboard shows "Access restricted"
- ✅ Is your Telegram ID in `WHITELIST_USER_IDS`?
- ✅ Open Mini App FROM Telegram (not browser)
- ✅ Telegram must send valid `initData`

### Products API returns empty
- ✅ Check `/tmp/songket-db.json` exists
- ✅ Database should auto-create on first call
- ✅ Vercel: Check `/tmp` permissions (may need env var)

---

## Next Steps

### Immediate (Today)
- [ ] Run locally & test products API
- [ ] Deploy to Vercel
- [ ] Test Mini App from Telegram
- [ ] Create admin group in Telegram

### Short Term (This Week)
- [ ] Add more products
- [ ] Customize pricing
- [ ] Configure whitelist with real Telegram IDs
- [ ] Test security scanning (VirusTotal)

### Long Term
- [ ] Add payment integration
- [ ] Store database in Upstash Redis
- [ ] Add user authentication
- [ ] Real-time threat notifications
- [ ] Multi-language support

---

## Files Changed

### New Files
- `api/products.js` - Node.js products API
- `api/groups.js` - Node.js groups API
- `frontend/src/hooks/useApi.ts` - React API hooks
- `frontend/src/components/ProductCard.tsx` - Product UI
- `frontend/src/components/GroupList.tsx` - Groups UI
- `frontend/src/pages/UserProducts.tsx` - Products page
- `frontend/src/pages/AdminDashboard.tsx` - Admin dashboard
- `INTEGRATION_GUIDE.md` - Detailed integration docs
- `DEPLOYMENT_QUICK_START.md` - This file

### Modified Files
- `frontend/vite.config.ts` - Added proxy config
- `package.json` - Added npm scripts

### Unchanged
- All Python backend files (`api/*.py`)
- `App.tsx`, `Dashboard.tsx` - Your original UI
- `.env.example`, `requirements.txt`, `vercel.json`

---

## Support

If something doesn't work:
1. Check the logs (terminal output)
2. Read `INTEGRATION_GUIDE.md` for detailed docs
3. Verify all environment variables are set
4. Make sure ports aren't blocked (8000, 5173)

---

**Ready? Let's go! 🚀**

```bash
npm install && pip install -r requirements.txt
python local_api.py  # Terminal 1
cd frontend && npm run dev  # Terminal 2
```

Visit http://localhost:5173/ and enjoy!
