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

Registration forms are a front-end preview. They save to the browser's `localStorage` through
`saveRegistration` in `components/forms/fields.tsx`; replace that with a call to your backend.
