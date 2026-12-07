# SubAutopsy

Next.js app that connects to your Gmail (read-only) to automatically find unused subscriptions.

## Features
- Login with Google
- Connect **multiple** Gmail accounts
- Read-only Gmail scan for receipts & renewal emails
- Dashboard showing monthly cost and detected subscriptions
- Data stored locally in SQLite

## Setup

### 1. Create a Google Cloud project and OAuth client

1. Go to [Google Cloud Console](https://console.cloud.google.com/).
2. Create a new project (or select an existing one).
3. Enable the **Gmail API**:
   - APIs & Services → Library → search “Gmail API” → Enable.
4. Configure the OAuth consent screen:
   - APIs & Services → OAuth consent screen
   - User type: External
   - Fill in app name, support email, and developer contact.
   - Add scopes: `.../auth/userinfo.email`, `.../auth/userinfo.profile`, and `https://www.googleapis.com/auth/gmail.readonly`
   - Add your email as a test user while the app is in Testing mode.
5. Create credentials:
   - APIs & Services → Credentials → Create credentials → OAuth client ID
   - Application type: **Web application**
   - Name: SubAutopsy (local)
   - Authorized JavaScript origins: `http://localhost:3000`
   - Authorized redirect URIs: `http://localhost:3000/api/auth/callback/google`
   - Create and copy the **Client ID** and **Client Secret**.

### 2. Environment variables

Copy `.env.example` to `.env.local` and fill in the values:

```bash
cp .env.example .env.local
```

Generate a secret:

```bash
openssl rand -base64 32
```

Then edit `.env.local`:

```
AUTH_SECRET=the-generated-secret
AUTH_GOOGLE_ID=your-client-id.apps.googleusercontent.com
AUTH_GOOGLE_SECRET=your-client-secret
NEXTAUTH_URL=http://localhost:3000
```

### 3. Install and run

```bash
npm install
npx drizzle-kit push   # creates the SQLite database
npm run dev
```

Open http://localhost:3000

## Connecting multiple accounts

After signing in, click **“Connect another email”** on the dashboard. You will be prompted to choose a different Google account. It will be linked to the same user so you can scan more than one inbox.

## Notes

- The app requests only the `gmail.readonly` scope.
- Data stays in a local SQLite file (`subautopsy.db`).
- While the OAuth consent screen is in Testing mode, only test users you added can sign in.
