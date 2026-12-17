# Tasks

Who does what, so Codex and Claude never change the same files at the same time. Tick a box in the pull request that
finishes it. The owner decides the order; ask before starting anything not listed.

## Codex

- [ ] **Monthly statement PDF for trade accounts.** `GET /api/app/me/statement?month=YYYY-MM` (Bearer login): every
      order of that month with date, order no., total, paid or not, and the month's totals; same look as
      `src/lib/invoice.ts` (reuse its helpers, Helvetica + Noto Sans SC only for Chinese). App: a "Statements" row on
      the Me screen that lists the last 12 months and opens the PDF. Files: new `src/app/api/app/me/statement/route.ts`,
      new `src/lib/statement.ts`, `mobile/src/app/(tabs)/me.tsx`, i18n keys in all three languages.
- [ ] **Low stock list in the admin.** A "Low stock" filter on `/admin/products` (stock ≤ a number set in Settings,
      default 5) and a count on the orders dashboard. Files: `src/app/admin/(panel)/products/page.tsx`,
      `src/app/admin/(panel)/page.tsx`, `src/app/admin/(panel)/settings/page.tsx`, `src/app/admin/actions.ts`
      (one new setting only).

## Claude

- [ ] Point the phone app at the live server once it is deployed (Netlify + Neon), EAS build profiles, store listing
      texts and screenshots. Files: `mobile/app.json`, `mobile/app.config.js`, `mobile/eas.json`, `mobile/README.md`.
- [x] Product data: Excel import template (Admin → Import). Done: template with Products/Cars/How to sheets, upload .xlsx or .csv, Fits codes link cars. Still needed: the real product list from the owner.
      Files: `src/app/admin/(panel)/import/page.tsx`, `src/app/admin/actions.ts` (`importCsv` only).
- [ ] Reviews of Codex's pull requests when the owner sends them.

## Done

- Trade-first home, quick order, order again, OEM / part number search, invoice PDF, home banners, receipts,
  DuitNow QR, pickup maps, Malaysian car list with engines and gearboxes, Netlify + Neon support.
