# Nikken Select 日研优选

Online parts shop for NIKKEN Marketing Sdn Bhd (Malaysia): car owners and approved workshops order parts from NIKKEN and the other brands NIKKEN Marketing distributes.

- **Shop** (`/`): find parts by car, brand and category filters, English / 中文 / BM, cart, pickup or delivery, payment by bank transfer (bank details and DuitNow QR on the order page; the customer uploads the receipt there), pay at pickup, cash on delivery, or online (Stripe: card, FPX, GrabPay; the processing fee set in admin is added for the customer). Installs to the phone home screen.
- **Accounts and prices**: individuals sign up and pay retail prices; workshops and parts shops apply and, once approved, get their own price level (each product has a retail, workshop and parts shop price).
- **Membership**: customers in the chosen account types earn points on goods in completed orders (1 point per RM 1 by default); tiers (Member, Bronze 梅, Silver 竹, Gold 松 by default) take an extra % off. Tiers, discounts and rules are set in `/admin/membership`.
- **Bank transfer receipts**: the customer uploads a screenshot, photo or PDF of the transfer from the app or the order page; staff get an email / Telegram alert, see "Receipts to check" on the order list, check the bank account and tap **Mark as paid** (the customer gets a notification).
- **Pickup points**: customers choose where to collect; each point can have its map location (Settings → Pickup points) for the Waze and Google Maps buttons.
- **Admin** (`/admin`): orders (status, payment, receipts, WhatsApp the customer), products (stock, photos, fitment), all prices in one table (`/admin/prices`), car models, customers (approve workshops and parts shops, points and manual point adjustments), membership tiers, CSV import (columns retail, workshop, shop), settings (WhatsApp number, delivery fees, bank details, DuitNow QR, pickup points and their map locations).

Prices are always calculated on the server from the database. Money is stored in sen.

## Run locally

```bash
npm install
npm run dev
```

Open http://localhost:3100 (admin: http://localhost:3100/admin, password `admin` in development). Without `DATABASE_URL` the app uses an embedded Postgres stored in `./.pglite` and fills it with sample data on first start.

## Deploy on Vercel

1. Import this repository as a new Vercel project.
2. Storage → add a **Neon Postgres** database in **Singapore (AWS ap-southeast-1)** (sets `DATABASE_URL`; the server runs in Singapore too, see `vercel.json`) and a **Blob** store (sets `BLOB_READ_WRITE_TOKEN`). Blob is required: product photos, the DuitNow QR and customers' payment receipts are stored there (each file gets an unguessable link).
3. Environment variables:

| Variable | Needed | What it is |
|---|---|---|
| `ADMIN_PASSWORD` | yes | Staff login password for `/admin` |
| `SESSION_SECRET` | yes | Long random text used to sign logins |
| `PUBLIC_URL` | yes | The shop address, e.g. `https://nikkenselect.my` |
| `STRIPE_SECRET_KEY` | for online payment | Stripe → Developers → API keys (start with the `sk_test_…` test key) |
| `STRIPE_WEBHOOK_SECRET` | for online payment | Stripe → Developers → Webhooks → add endpoint `https://<your domain>/api/stripe/webhook` with event `checkout.session.completed`, then copy its signing secret (`whsec_…`) |
| `STRIPE_METHODS` | optional | Payment methods, default `card,fpx,grabpay` (each must be turned on in Stripe → Settings → Payment methods) |
| `RESEND_API_KEY`, `NOTIFY_EMAIL`, `NOTIFY_FROM` | optional | Email to staff for every new order and every uploaded receipt |
| `TELEGRAM_BOT_TOKEN`, `TELEGRAM_CHAT_ID` | optional | Telegram message to staff for every new order and every uploaded receipt |

Tables are created automatically on the first request. Sample data is added only when the database is empty: replace it in `/admin` before going live (prices, fitment, pickup addresses and map locations, WhatsApp number, bank details, DuitNow QR), and clear the notice bar text in Settings.

## Brand files

`brand/logo/` holds the logo and app icon (SVG and PNG in all sizes).
