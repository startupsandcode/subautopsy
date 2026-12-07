# SubAutopsy

Next.js app that connects to your Gmail (read-only) to automatically find unused subscriptions.

## Features
- Login with Google
- Connect **multiple** Gmail accounts
- Read-only Gmail scan for receipts & renewal emails
- Dashboard showing monthly cost and detected subscriptions
- Postgres database (Neon) — ready for Vercel

## Setup

### 1. Neon database
1. Go to [neon.tech](https://neon.tech) and create a project.
2. Copy the connection string (use the pooled one for the app).
3. Put it in `.env.local` as `DATABASE_URL`.

### 2. Google OAuth
1. Create a Google Cloud project and enable the **Gmail API**.
2. Configure OAuth consent screen (External, add test users).
3. Create OAuth client ID (Web application):
   - Authorized redirect URI: `http://localhost:3000/api/auth/callback/google`
   - For production also add: `https://your-app.vercel.app/api/auth/callback/google`
4. Copy Client ID and Client Secret.

### 3. Environment variables
```bash
cp .env.example .env.local
```
Fill in the values (including a random `AUTH_SECRET`).

### 4. Install and push schema
```bash
npm install
npm run db:push
npm run dev
```

## Deploy to Vercel
1. Connect the GitHub repo in Vercel.
2. Add the same environment variables (use the Neon connection string and production Google redirect).
3. Deploy.

## Connecting multiple accounts
After signing in, click **“Connect another email”** on the dashboard.
