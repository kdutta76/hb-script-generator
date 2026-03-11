# HB Script Generator — Web App Deployment Guide

## Architecture
- **Frontend**: React + Vite → deploy to **Vercel** (free)
- **Backend**: Node.js + Express → deploy to **Railway** (free tier)
- **Database + Auth**: **Supabase** (free tier — 50,000 MAU, 500MB storage)
- **Payments**: **Stripe** (2.9% + $0.30 per transaction, no monthly fee)

---

## Step 1 — Supabase Setup (10 min)

1. Go to [supabase.com](https://supabase.com) → Create new project
2. Note your **Project URL** and **anon public key** (Settings → API)
3. Also copy the **service_role key** (keep secret — backend only)
4. Go to **SQL Editor** → paste the entire contents of `supabase-schema.sql` → Run

### Enable Google OAuth
1. Supabase Dashboard → Authentication → Providers → Google → Enable
2. Go to [console.cloud.google.com](https://console.cloud.google.com)
3. Create a project → APIs & Services → Credentials → OAuth 2.0 Client ID
4. Authorized redirect URIs: `https://your-project.supabase.co/auth/v1/callback`
5. Copy Client ID and Secret back into Supabase → Save

---

## Step 2 — Stripe Setup (5 min)

1. Go to [stripe.com](https://stripe.com) → Create account
2. Dashboard → Developers → API Keys → copy **Secret key** (`sk_test_...` for testing)
3. Set your price: in `backend/.env`, set `PRO_PRICE_CENTS=2900` (= $29)
4. For webhooks (needed to confirm payments):
   - Stripe Dashboard → Webhooks → Add endpoint
   - URL: `https://your-backend-url.railway.app/api/billing/webhook`
   - Events to listen: `checkout.session.completed`
   - Copy the **Signing secret** (`whsec_...`)

---

## Step 3 — Deploy Backend to Railway (5 min)

1. Go to [railway.app](https://railway.app) → New Project → Deploy from GitHub
2. Connect your repo → select the `backend` folder (or set root to `/backend`)
3. Add environment variables (Settings → Variables):

```
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
ANTHROPIC_API_KEY=sk-ant-your-shared-key-for-free-users
STRIPE_SECRET_KEY=sk_test_your-stripe-key
STRIPE_WEBHOOK_SECRET=whsec_your-webhook-secret
PRO_PRICE_CENTS=2900
FRONTEND_URL=https://your-app.vercel.app
PORT=3001
```

4. Railway will auto-detect Node.js and start the server
5. Copy your Railway backend URL (e.g. `https://hb-app.railway.app`)

---

## Step 4 — Deploy Frontend to Vercel (5 min)

1. Go to [vercel.com](https://vercel.com) → New Project → Import from GitHub
2. Set **Root Directory** to `frontend`
3. Add environment variables:

```
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key
VITE_API_URL=https://your-backend.railway.app
```

4. Deploy → Vercel gives you a URL like `https://hb-app.vercel.app`
5. Go back to Railway → update `FRONTEND_URL` to your Vercel URL

---

## Step 5 — Final Checks

- [ ] Visit your Vercel URL → you should see the login page
- [ ] Sign up with email → check email for confirmation link
- [ ] Sign in → app should load
- [ ] Try generating a script (uses your shared Anthropic key for free tier)
- [ ] Go to Pricing → click Upgrade → Stripe test checkout appears
  - Use card: `4242 4242 4242 4242`, any future date, any CVC
- [ ] After payment → redirected to success page → Settings shows Pro
- [ ] Add your own Anthropic API key in Settings → generate unlimited scripts

---

## Setting the Pro Price

In `backend/.env`:
```
PRO_PRICE_CENTS=2900   # $29
PRO_PRICE_CENTS=1900   # $19
PRO_PRICE_CENTS=4900   # $49
```

The pricing page shows "??" for price by default — update `PricingPage.jsx` line with `<span id="price">??</span>` to show your actual price, e.g. `$29`.

---

## Local Development

```bash
# Backend
cd backend
cp .env.example .env   # fill in your values
npm install
npm run dev            # runs on :3001

# Frontend (new terminal)
cd frontend
cp .env.example .env   # fill in your values
npm install
npm run dev            # runs on :5173, proxies /api to :3001
```

---

## File Structure

```
hb-app/
├── frontend/
│   ├── src/
│   │   ├── pages/
│   │   │   ├── AuthPage.jsx       ← Login + Google OAuth
│   │   │   ├── AppPage.jsx        ← Main script generator
│   │   │   ├── PricingPage.jsx    ← Free vs Pro comparison
│   │   │   ├── SettingsPage.jsx   ← API key management
│   │   │   └── UpgradeSuccess.jsx ← Post-payment confirmation
│   │   ├── components/
│   │   │   └── Layout.jsx         ← Nav with usage meter
│   │   ├── hooks/
│   │   │   └── useAuth.jsx        ← Auth context
│   │   ├── lib/
│   │   │   ├── api.js             ← All backend calls
│   │   │   ├── supabase.js        ← Supabase client
│   │   │   └── data.js            ← Hooks, templates, constants
│   │   └── main.jsx               ← Router + auth guard
│   └── package.json
├── backend/
│   ├── src/
│   │   ├── routes/
│   │   │   ├── auth.js            ← Token verification
│   │   │   ├── generate.js        ← AI generation + usage tracking
│   │   │   ├── billing.js         ← Stripe checkout + webhook
│   │   │   └── user.js            ← Profile + API key storage
│   │   ├── middleware/
│   │   │   └── auth.js            ← JWT validation middleware
│   │   ├── lib/
│   │   │   └── supabase.js        ← Supabase service client
│   │   └── index.js               ← Express server
│   └── package.json
└── supabase-schema.sql            ← Run this in Supabase SQL Editor
```
