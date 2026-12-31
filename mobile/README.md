# Nikken Select app (iPhone + Android)

The customer app for Nikken Select 日研优选, built with Expo (React Native). It uses the same server as the website and the staff admin (the Next.js app in the folder above), so products, prices, car fitment and orders are managed in one place at `/admin`.

## What is in it

- **Home**: search, brand banner, categories, popular parts. Workshops and parts shops also see their price level, points and recent orders with "Order again".
- **Search**: part number, OEM number, car or product name.
- **Parts**: every part with category and brand filters; workshops and parts shops get a compact list to order from quickly.
- **Cars** (workshops and parts shops only): look up parts by car. Customers have no car picker for now (`src/lib/features.ts`); they see "Fits these cars" on each product.
- **Product**: photo, left / right / pair, quantity, warranty, stock, the cars it fits.
- **Cart & checkout**: pick up (free, choose the pickup point, Waze / Google Maps buttons) or delivery, contact details, payment: pay at pickup, bank transfer, cash on delivery (all no fee) or online by card / FPX / GrabPay through Stripe (the fee set in admin is added).
- **Order**: progress (received → confirmed → ready / shipped → completed), totals, directions to the pickup point, send the order on WhatsApp. Bank transfer orders show the amount, bank details and DuitNow QR, and the customer uploads the receipt (a screenshot from the photo library, or a photo of the deposit slip; it is shrunk to a small JPEG first). Staff mark it paid in the admin and the customer gets a notification.
- **Me**: sign up or log in as an individual (retail prices), workshop or parts shop (their own prices after approval); membership card with points, tier and progress, tiers screen; account deletion, my orders, language (English, 中文, BM), privacy policy.
- **Push notifications** when staff change an order's status in the admin (needs the EAS project id, see below).
- **Permissions**: photos and camera, only when the customer uploads a receipt (the wording is in `app.json` under `expo-image-picker`; Apple reviews it). The microphone is not used.

## The look

One design system after Apple's Human Interface Guidelines; light and dark follow the phone. Read [`DESIGN.md`](DESIGN.md) before changing a screen.

## Try it

The web preview of the app is served by the shop site at `/app` (rebuild it with the command below after changing the app).

```bash
npm install
EXPO_PUBLIC_API_URL=http://localhost:3100 npx expo start
```

## Rebuild the web preview at /app

```bash
EXPO_WEB_BASE=/app npx expo export --platform web --output-dir dist-app
rm -rf ../public/app && cp -r dist-app ../public/app
```

## Publish to the App Store and Google Play

1. Accounts (in the company's name, NIKKEN Marketing Sdn Bhd):
   - Expo account at expo.dev (free).
   - Apple Developer Program (USD 99 / year). An organisation account needs a D-U-N-S number.
   - Google Play Console (USD 25 once). An organisation account needs a D-U-N-S number.
2. In this folder:
   ```bash
   npx eas-cli@latest login
   npx eas-cli@latest init          # links the project and adds extra.eas.projectId to app.json (push notifications need it)
   npx eas-cli@latest build --platform all --profile production
   npx eas-cli@latest submit --platform all
   ```
   EAS creates and stores the signing keys. For iOS it asks for the Apple ID once.
3. Store listings: app name *Nikken Select*, description, screenshots (iPhone 6.9" and Android phone), privacy policy URL `https://<shop domain>/privacy`, support email.
4. Bundle id / package name: `jp.nikkenauto.select` (change in `app.json` before the first upload if another id is preferred; it cannot change afterwards).

`extra.apiUrl` in `app.json` is the server address the phone apps use. Change it when the shop moves to its own domain.

## Fonts

The app uses the phone's own font. `assets/fonts` holds subsets of Barlow Condensed and Shippori Mincho (SIL Open Font License), only for the brand artwork. Add new Japanese words to `src/lib/jp.ts` and rerun `python3 scripts/subset-fonts.py <folder with @expo-google-fonts packages>`.
