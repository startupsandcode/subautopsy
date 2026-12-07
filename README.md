# SubAutopsy

Next.js app that connects to your Gmail (read-only) to automatically find unused subscriptions.

## Features
- Login with Google
- Connect **multiple** Gmail accounts
- Read-only Gmail scan for receipts & renewal emails
- Dashboard showing monthly cost and detected subscriptions
- Data stored locally in SQLite

## Setup

1. Create a Google Cloud project and enable the Gmail API.
2. Create OAuth 2.0 credentials (Web application).
   - Authorized redirect URI: `http://localhost:3000/api/auth/callback/google`
3. Copy `.env.example` to `.env.local` and fill in the values.
4. Install and run:

```bash
npm install
npx drizzle-kit push
npm run dev
```

Then open http://localhost:3000

## Connecting multiple accounts
After signing in, click **“Connect another email”** on the dashboard. You will be prompted to choose a different Google account. It will be linked to the same user.
