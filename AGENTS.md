# Working on Nikken Select (for AI agents such as Codex and Claude, and for people)

Nikken Select 日研优选 is the parts shop of NIKKEN Marketing Sdn Bhd (Malaysia): a **trade ordering app for workshops
and parts shops** (individual car owners can buy too, at retail price). One Next.js server runs the website, the
staff admin (`/admin`) and the JSON API used by the phone app (`mobile/`, Expo / React Native).

Two agents work on this repository: **Codex** and **Claude**. The split of work is in `TASKS.md`. Read it before you
start, take only tasks marked for you, and update its checkbox in the same pull request.

## Layout

| Path | What it is |
|---|---|
| `src/app/` | Next.js 14 App Router: shop (`page.tsx`, `shop.tsx`), order page, `admin/` (pages + `actions.ts` server actions), `api/` |
| `src/app/api/app/` | JSON API for the phone app (CORS via `src/lib/api.ts`; trade login by `Authorization: Bearer`) |
| `src/lib/` | Server code: `db.ts` (Postgres via `DATABASE_URL`, or embedded PGlite in `./.pglite` locally), `schema.ts`, `shop.ts` (catalogue, orders), `pricing.ts`, `auth.ts`, `uploads.ts`, `invoice.ts`, `vehicles-my.ts` + `cars-my.json` (Malaysian car list) |
| `mobile/` | The phone app (Expo SDK 58, expo-router in `mobile/src/app`). Its web build is served by the site at `/app` from `public/app` |
| `public/app/` | Built web preview of the phone app — generated, never edit by hand |
| `film/` | The NIKKEN brand film, edited in code with Remotion; its own `package.json`, see `film/README.md`. Not part of the website build |

## Run and check

```bash
npm install
npm run dev            # http://localhost:3100, admin password "admin" in development
npx tsc --noEmit -p .  # server and website must type-check
npm run build          # must compile
cd mobile && npm install && npx tsc --noEmit   # app must type-check
```

Rebuild the app's web preview only when `mobile/` changed (from `mobile/`):
`EXPO_WEB_BASE=/app npx expo export --platform web --output-dir dist-app`, then replace `public/app` with `dist-app`.
If you cannot run the export, say so in the pull request and leave `public/app` alone.

## Rules

- **Money is integer sen** (RM 1 = 100) everywhere: database, API, app. Format with `rm()`.
- **Schema changes** go in `src/lib/schema.ts` as idempotent SQL (`CREATE TABLE IF NOT EXISTS`, `ALTER TABLE … ADD COLUMN IF NOT EXISTS`). It runs on every cold start, split on `;` + newline, so no `;` at the end of a line inside one statement. No migration tool.
- **Prices**: each product has retail, workshop (`trade_price`) and parts shop (`shop_price`) prices; the server works out the customer's price (`src/lib/pricing.ts`). Never trust a price sent by the app.
- **Every user-facing text in three languages**: English, 中文 (Simplified), Bahasa Malaysia — `mobile/src/lib/i18n.ts` (app) and `src/lib/i18n.ts` (website). Add a key to all three.
- Japanese accent words in the app live in `mobile/src/lib/jp.ts`; new characters need `mobile/scripts/subset-fonts.py`, so avoid new Japanese unless asked.
- Workshops and parts shops are "parts shop" (门市店), never "dealer".
- Look of the app: one design system after Apple's Human Interface Guidelines, light and dark follow the phone. Read `mobile/DESIGN.md` before touching a screen; never write a colour, text size, corner or gap by hand. Customers have no car picker for now (`mobile/src/lib/features.ts`).
- Uploads go through `saveUpload()` (`src/lib/uploads.ts`); the file type is read from the bytes.
- Admin actions start with `await guard()`. API routes that show an order need its secret `token` or the admin cookie.
- Keep commits small and messages in plain English. Never commit secrets, `.env*`, `.pglite`, `.uploads`.

## Pull requests

One task per branch and pull request, named after the task (e.g. `codex/monthly-statement`). In the description:
what changed, how you checked it (type-check, build, what you clicked), screenshots for screens, and anything not done.
Do not change files another open pull request is changing; if you must, say so. The owner (or Claude, at the owner's
request) reviews and merges.
