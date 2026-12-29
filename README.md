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

No environment variables are needed. Built-in demo accounts for Admin, Company, Advisor and Fund
are created automatically and prefilled on `/login` (see `lib/demo.ts`). Remove them before real use.

Accounts, cases and documents are stored locally in `data/` (SQLite plus an `uploads/` folder).
On Vercel, data goes to temporary storage, uploads are limited to 4 MB, and a notice tells visitors
that entries will be cleared.
