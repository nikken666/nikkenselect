# Tasks

Who does what, so Codex and Claude never change the same files at the same time. Tick a box in the pull request that
finishes it. The owner decides the order; ask before starting anything not listed.

## Codex

- [ ] **Monthly statement PDF for trade accounts.** `GET /api/app/me/statement?month=YYYY-MM` (Bearer login): every
      order of that month with date, order no., total, paid or not, and the month's totals; same look as
      `src/lib/invoice.ts` (reuse its helpers, Helvetica + Noto Sans SC only for Chinese). App: a "Statements" row on
      the Me screen that lists the last 12 months and opens the PDF. Files: new `src/app/api/app/me/statement/route.ts`,
      new `src/lib/statement.ts`, `mobile/src/app/(tabs)/me/index.tsx`, i18n keys in all three languages. Look: `mobile/DESIGN.md`.
- [ ] **Low stock list in the admin.** A "Low stock" filter on `/admin/products` (stock ≤ a number set in Settings,
      default 5) and a count on the orders dashboard. Files: `src/app/admin/(panel)/products/page.tsx`,
      `src/app/admin/(panel)/page.tsx`, `src/app/admin/(panel)/settings/page.tsx`, `src/app/admin/actions.ts`
      (one new setting only).

- [ ] **Brand film: cut-downs** (separate from the app tasks above; can run alongside them). The 60-second film
      lives in `film/` (Remotion, read `film/README.md`). Add these compositions, reusing the existing scenes in
      `film/src/scenes/` and the shot list in `film/src/shots.ts`; never retype copy, take it from `film/src/copy.ts`:
      - `Cut30` 30 s, 1920×1080 and `Cut30-vertical` 1080×1920: shots 1, 3, 5, 7, 9 (shortened), 11, 12.
      - `Cut15-vertical` 15 s, 1080×1920: shots 3, 5, 9 (two products), 12.
      - `Bumper6-vertical` 1080×1920 and `Bumper6-square` 1080×1080: shot 5 (water settling) then the end card.
      - `LedLoop` 15 s, 1920×1080, no audio, no subtitles: shots 9 and 10 then the end card, made to loop cleanly.
      - `Product-<name>` × 4, 10 s, 1080×1080 and 1080×1920: one per product photo, a slow push-in, its name from
        `COPY[lang].products`, the logo at the end.
      - Each in zh, en and ms (a `lang` prop, like `Hero`). Vertical and square frames crop the 16:9 photos and clips
        to their centre and move text into the safe area (150 px from top and bottom in 9:16).
      - Add every composition to `film/scripts/render-all.mjs`.
      Check: `cd film && npm install && npm run check`, render one still of each with
      `npx remotion still src/index.ts <id> out/<id>.png --frame=<n>` and put the stills in the pull request.
      Files: new `film/src/cuts/*.tsx`, `film/src/Root.tsx`, `film/scripts/render-all.mjs`. Do not change
      `film/src/Hero.tsx`, `film/src/shots.ts` or `film/src/copy.ts` (Claude's).

## Claude

- [ ] App UI: one design system after Apple's Human Interface Guidelines, light and dark mode, native navigation and gestures
      (was "App UI 1/2" and "2/2" for Codex). Built on branch `claude/app-apple-design`, notes in `mobile/DESIGN.md`.
      Waiting for the owner's yes to go live. Until then nobody else changes `mobile/src`.
- [ ] Point the phone app at the live server once it is deployed (Netlify + Neon), EAS build profiles, store listing
      texts and screenshots. Files: `mobile/app.json`, `mobile/app.config.js`, `mobile/eas.json`, `mobile/README.md`.
- [x] Product data: Excel import template (Admin → Import). Done: template with Products/Cars/How to sheets, upload .xlsx or .csv, Fits codes link cars. Still needed: the real product list from the owner.
      Files: `src/app/admin/(panel)/import/page.tsx`, `src/app/admin/actions.ts` (`importCsv` only).
- [ ] Brand film: the 60-second edit (`film/src/Hero.tsx`), the shot list and AI prompts (`film/src/shots.ts`),
      the copy (`film/src/copy.ts`), dropping in AI clips, music and voice-over as the owner sends them.
- [ ] Reviews of Codex's pull requests when the owner sends them.

## Done

- Trade-first home, quick order, order again, OEM / part number search, invoice PDF, home banners, receipts,
  DuitNow QR, pickup maps, Malaysian car list with engines and gearboxes, Netlify + Neon support.
