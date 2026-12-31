# The look of the app

One design system for every screen, after Apple's Human Interface Guidelines. The rule behind it: **screens never write a
colour, text size, corner or gap by hand.** They use the names in `src/lib/theme.tsx` and the parts in `src/components/`.

## Three layers

| Layer | What is in it | How it looks | Where |
|---|---|---|---|
| Controls (floating) | navigation bar buttons, tab bar, "Add to cart" / "Place order" bar | Liquid Glass on iOS 26, the system's blur before that, solid on Android and with Reduce Transparency | system bars; `Glass.tsx`, `ActionBar.tsx` |
| Support | search field, filters, segmented controls, notes, section titles | quiet grey fills, no shadow | `Chip`, `Segmented`, `Note`, `Section`, `SearchLink` |
| Content | products, lists, forms, order details | plain surfaces on a grey page, never glass, never a card inside a card | `Group` + `Row`, `ProductCard`, `Field` |

Sheets (log in, sign up) come on top of all three.

## Tokens (`src/lib/theme.tsx`, values in `src/lib/palette.ts`)

- **Colour = a role**, never a look: `bg`, `cell`, `inset`, `label`, `label2`, `accent`, `ok`, `warn` … On iPhone the neutral
  roles are Apple's own dynamic colours (`system.ios.ts`). Red has two roles: `accent` for links and marks, `accentFill`
  behind white text. At most one or two filled red buttons per screen.
- **Text**: the system font in Apple's text styles, `<Txt s="body">`, from `large` (34) to `caption2` (11). It follows the
  text size set on the phone; from 1.35× (`T.big`) things stand below each other instead of side by side.
- **Space** `S`: 4, 8, 12, 16, 20, 24, 32. **Corners** `R` with `round()`: continuous, inner = outer − gap. **Touch** ≥ 44.
- **Shadow**: one soft shadow, only under floating controls, none in dark mode.
- **Icons**: `<Icon name>` draws SF Symbols on iPhone and our own drawings elsewhere (Apple allows SF Symbols only on its
  own platforms).
- **Haptics** (`src/lib/feel.ts`): light tap for adding, selection tick for choosing, success after an order.

The brand has one loud place: the banner on Home (italic capitals, stripes, vertical Japanese). The member card and the red
stamp are the only other artwork. Controls and body text never use the brand fonts.

## Phone settings the app follows, live

| Setting | What changes |
|---|---|
| Light / dark | `light` / `dark` palette; no switch inside the app |
| Increase Contrast | `lightHigh` / `darkHigh`: text about 7:1, stronger lines, outlines on buttons and bars |
| Reduce Transparency | bars and floating controls become solid |
| Reduce Motion | the banner stops turning by itself, pictures and search appear without a fade; page changes follow the system |
| Text size | all text grows; layouts stack |

## Native parts

iPhone and Android use the system's own tab bar (`NativeTabs`), navigation bar, search field, share sheet and pull to refresh.
iPhone also has large titles, the system's segmented control and a long-press menu on products. The browser preview has none of
these, so it has look-alikes: `Page.web.tsx`, `TabBar.tsx`, `Glass.web.tsx`, `Segmented.tsx` (Android uses this one too). Real
Liquid Glass and SF Symbols can only be judged on an iPhone.

## Changing something

1. New colour or new pair of text and background: add it to `src/lib/palette.ts` and to `scripts/contrast.mjs`, then
   `node scripts/contrast.mjs` (small text needs 4.5:1, large text and marks 3:1, with Increase Contrast more).
2. New screen: `<Page title …>` with `Group` / `Row` inside; actions of the screen in `actions`, the main action in `bar`.
3. Every icon button needs a label for screen readers, in all three languages.
4. Look at it in light and dark, with Increase Contrast and Reduce Transparency, with the largest text, on a small phone
   (320 pt wide), and in English, Chinese and Malay.
