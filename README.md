# Embee Special Situations

Responsive Next.js site for Embee Special Situations.

```bash
npm install
npm run dev
```

Open http://localhost:3000.

- `app/` holds the pages: home, registration (`company`, `firm`, `fund`), `who-sees-what` and `questions`.
- `components/` holds the shared and interactive pieces.
- `lib/content.ts` holds the situations, timeline, sample offers, stats and FAQs.

## Platform

Requires Node.js 22.13 or later.

- Companies and advisory firms register, upload cases with documents and track them at `/dashboard`.
- Funds register and wait for approval.
- Embee admins review cases and approve funds at `/admin`.

Create an admin account:

```bash
npm run create-admin -- admin@example.com
```

Accounts, cases and documents are stored in `data/` (SQLite plus an `uploads/` folder).
Set `DATA_DIR` to use another location. Back this folder up, and host the app on a server with a
persistent disk for real use.

### Vercel demo

On Vercel without `DATA_DIR`, the app runs in demo mode. Data goes to the function's temporary
folder, uploads are limited to 4 MB, and a notice tells visitors that entries will be cleared.
To sign in as an admin there, set `ADMIN_EMAIL` and `ADMIN_PASSWORD` in the Vercel project settings.
