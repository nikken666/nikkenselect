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

- [ ] **App UI 1/2 — light and dark mode that follow the phone.** Today every colour is a fixed constant `C` in
      `mobile/src/lib/theme.ts`, used inside module-level `StyleSheet.create` in about 20 files, and `app.json` has
      `"userInterfaceStyle": "light"`. Change to:
      - `"userInterfaceStyle": "automatic"` (also `android.userInterfaceStyle` if needed).
      - Two palettes from Apple's system colours (iOS Human Interface Guidelines, "Color"):
        - Light: background `#F2F2F7`, grouped cell `#FFFFFF`, label `#000000`, secondary label `#3C3C4399`, separator `#3C3C4349`, fill `#7878801F`.
        - Dark: background `#000000`, grouped cell `#1C1C1E`, elevated `#2C2C2E`, label `#FFFFFF`, secondary label `#EBEBF599`, separator `#54545899`, fill `#7878805C`.
        - Brand red stays the action colour: `#CE3339` in light, a lighter `#FF5A5F`-ish red in dark that still has 4.5:1 contrast on `#1C1C1E`.
        - Green and status tints also need dark versions.
      - A `useTheme()` hook (`useColorScheme()`) returning `{ C, scheme }`. Styles built with a `makeStyles(C)` function
        memoised per scheme; no colour may stay in a module-level stylesheet.
      - `StatusBar` style, navigation `contentStyle`/`sceneStyle` backgrounds, the custom `TabBar`, modals and the web
        build (`prefers-color-scheme`) all follow the scheme and switch live, without restarting the app.
      - Images that need it: logo has a white version for dark (`assets/` already has red, white and black NIKKEN
        logos). The product photo background, banners and stripes keep their look in both modes.
      - Shadows: none in dark mode (use elevated colour instead).
      - Check every screen in both modes: home (customer and trade), parts, search, product, cart, checkout and bank
        pay, order, me, account, member, add-car.
      Files: `mobile/app.json`, `mobile/src/lib/theme.ts`, every file in `mobile/src/app` and `mobile/src/components`
      (colours and styles only, no behaviour changes).
- [ ] **App UI 2/2 — iOS feel: navigation, scrolling and gestures** (start after 1/2 is merged; same files).
      Follow Apple's Human Interface Guidelines; on Android keep Material behaviour where iOS rules make no sense.
      - Native stack everywhere: swipe from the left edge to go back on every pushed screen (product, order, member,
        search). `account` stays a sheet that closes by swiping down (`presentation: 'modal'` / `formSheet`
        with grabber). Default iOS push animation; no custom fades except search.
      - Large titles that shrink into the inline nav bar on scroll (`headerLargeTitle`, translucent blurred header
        with `headerBlurEffect: 'systemMaterial'`, or the same look built with `expo-blur` if our custom header stays).
      - Tab bar: translucent blur (`expo-blur`), SF-style icons, tapping the active tab scrolls its list to the top.
      - Lists: inset grouped rows (10 pt corner radius, 16 pt insets, hairline separators indented to the text),
        rubber-band overscroll, pull to refresh (`RefreshControl`) on home, parts, orders.
        Use `FlatList` for long lists. Swipe a cart row left to delete (red "Delete"), long-press a product for a context menu
        (add to cart, share).
      - Touch: 44×44 pt minimum targets, pressed state (opacity 0.6 or highlight row) on everything tappable,
        `expo-haptics`: light impact on add to cart, success on order placed, selection on segmented controls and
        steppers.
      - Type: iOS text styles only (Large Title 34, Title 1 28, Title 2 22, Title 3 20, Headline 17 semibold, Body 17,
        Callout 16, Subheadline 15, Footnote 13, Caption 12), honour Dynamic Type (`allowFontScaling`, no fixed
        heights that clip text).
      - Keyboard: search and checkout fields scroll above the keyboard; return key goes to the next field.
      - Respect Reduce Motion (`AccessibilityInfo.isReduceMotionEnabled`) and safe areas on every screen.
      - Do not change what screens show, prices, the order flow, the three languages or the brand banner on home.
      Files: `mobile/src/app/**`, `mobile/src/components/**`, `mobile/package.json` (allowed new packages:
      `expo-blur`, `react-native-gesture-handler`, `react-native-reanimated`, `expo-symbols` — Expo SDK 58 versions via
      `npx expo install`).
      Check: `npx tsc --noEmit`, run on an iPhone (Expo Go or a dev build) in light and dark, rebuild `public/app`,
      screenshots of each screen in both modes in the pull request.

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
