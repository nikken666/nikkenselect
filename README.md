# Nikken Select 日研优选

Online parts shop for NIKKEN Marketing Sdn Bhd (Malaysia): car owners and approved workshops order parts from NIKKEN and the other brands NIKKEN Marketing distributes.

- **Shop** (`/`): find parts by car, brand and category filters, English / 中文 / BM, cart, pickup or delivery, payment by WhatsApp + bank transfer, pay at pickup, cash on delivery, or online (Stripe: card, FPX, GrabPay; the processing fee set in admin is added for the customer). Installs to the phone home screen.
- **Trade accounts** (`/trade`): workshops and dealers apply; once approved by staff they see trade prices.
- **Admin** (`/admin`): orders (status, payment, WhatsApp the customer), products (prices, stock, photos, fitment), car models, trade account approval, CSV import, settings (WhatsApp number, delivery fees, bank details, pickup points).

Prices are always calculated on the server from the database. Money is stored in sen.

## Run locally

```bash
npm install
npm run dev
```

Open http://localhost:3100 (admin: http://localhost:3100/admin, password `admin` in development). Without `DATABASE_URL` the app uses an embedded Postgres stored in `./.pglite` and fills it with sample data on first start.

## Deploy on Vercel

1. Import this repository as a new Vercel project.
2. Storage → add a **Neon Postgres** database (sets `DATABASE_URL`) and a **Blob** store (sets `BLOB_READ_WRITE_TOKEN`, for product photos).
3. Environment variables:

| Variable | Needed | What it is |
|---|---|---|
| `ADMIN_PASSWORD` | yes | Staff login password for `/admin` |
| `SESSION_SECRET` | yes | Long random text used to sign logins |
| `PUBLIC_URL` | yes | The shop address, e.g. `https://nikkenselect.my` |
| `STRIPE_SECRET_KEY` | for online payment | Stripe → Developers → API keys (start with the `sk_test_…` test key) |
| `STRIPE_WEBHOOK_SECRET` | for online payment | Stripe → Developers → Webhooks → add endpoint `https://<your domain>/api/stripe/webhook` with event `checkout.session.completed`, then copy its signing secret (`whsec_…`) |
| `STRIPE_METHODS` | optional | Payment methods, default `card,fpx,grabpay` (each must be turned on in Stripe → Settings → Payment methods) |
| `RESEND_API_KEY`, `NOTIFY_EMAIL`, `NOTIFY_FROM` | optional | Email to staff for every new order |
| `TELEGRAM_BOT_TOKEN`, `TELEGRAM_CHAT_ID` | optional | Telegram message to staff for every new order |

Tables are created automatically on the first request. Sample data is added only when the database is empty: replace it in `/admin` before going live (prices, fitment, pickup addresses, WhatsApp number, bank details), and clear the notice bar text in Settings.

## Brand files

`brand/logo/` holds the logo and app icon (SVG and PNG in all sizes).
