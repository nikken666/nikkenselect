// Colour values, by role. No imports: `node scripts/contrast.mjs` reads this file and checks every text/background pair.
// Names say what a colour is for, never how it looks. iPhone uses Apple's own dynamic colours for the neutral roles
// (see system.ios.ts); these values are used for our own roles, on Android, on the web and in SVG artwork.

export type Palette = {
  /** page */ bg: string;
  /** list group on the page */ cell: string;
  /** panel inside a cell */ inset: string;
  /** surface behind a product photo, on the page / inside a cell */ photo: string; photoIn: string;
  /** background of a grey control, normal / pressed */ fill: string; fill2: string;
  /** selected segment and its text */ seg: string; onSeg: string;
  /** hairline between rows */ sep: string;
  /** text: main, supporting; label3 is only for decorative marks such as chevrons */ label: string; label2: string; label3: string;
  /** red for links, icons and marks: only on bg, cell or accentSoft, never on a grey control */ accent: string;
  /** red behind white text */ accentFill: string;
  /** light red ground */ accentSoft: string;
  ok: string; okSoft: string; warn: string; warnSoft: string;
  /** selected filter */ inverse: string; onInverse: string;
  /** floating bars where the system has no glass: fill, edge highlight, outline */ glass: string; glassEdge: string; glassLine: string;
  /** member card */ card: string;
  /** outline of buttons and cards, only with Increase Contrast */ edge: string;
  /** soft shadow under floating controls (none in dark: the lighter surface shows the level) */ shadow: string;
};

const light: Palette = {
  bg: '#F2F2F7', cell: '#FFFFFF', inset: '#F2F2F7', photo: '#FFFFFF', photoIn: '#F2F2F7',
  fill: 'rgba(118,118,128,0.12)', fill2: 'rgba(118,118,128,0.22)', seg: '#FFFFFF', onSeg: '#000000', sep: 'rgba(60,60,67,0.22)',
  label: '#000000', label2: '#636368', label3: 'rgba(60,60,67,0.36)',
  accent: '#CE3339', accentFill: '#CE3339', accentSoft: '#FDF1F1',
  ok: '#1B7340', okSoft: '#E2F3E8', warn: '#7F4B00', warnSoft: '#FFF0D2',
  inverse: '#1C1C1E', onInverse: '#FFFFFF',
  glass: 'rgba(255,255,255,0.80)', glassEdge: 'rgba(255,255,255,0.9)', glassLine: 'rgba(0,0,0,0.05)',
  card: '#17191C', edge: 'transparent', shadow: '0 6px 24px rgba(0,0,0,0.10), 0 1px 3px rgba(0,0,0,0.05)',
};

const dark: Palette = {
  bg: '#000000', cell: '#1C1C1E', inset: '#2C2C2E', photo: '#3A3A3C', photoIn: '#3A3A3C',
  fill: 'rgba(118,118,128,0.28)', fill2: 'rgba(118,118,128,0.42)', seg: '#636366', onSeg: '#FFFFFF', sep: 'rgba(84,84,88,0.6)',
  label: '#FFFFFF', label2: '#AEAEB2', label3: 'rgba(235,235,245,0.36)',
  accent: '#FF6B70', accentFill: '#CE3339', accentSoft: '#3D171A',
  ok: '#6FD79B', okSoft: '#143222', warn: '#FFCB6B', warnSoft: '#3B2B0B',
  inverse: '#FFFFFF', onInverse: '#000000',
  glass: 'rgba(44,44,46,0.86)', glassEdge: 'rgba(255,255,255,0.16)', glassLine: 'rgba(255,255,255,0.04)',
  card: '#2C2C2E', edge: 'transparent', shadow: 'none',
};

/** "Increase Contrast": stronger text, fills and lines; bars and buttons get a visible outline (`edge`). */
const lightHigh: Palette = {
  ...light, bg: '#EBEBF0', inset: '#EBEBF0', photoIn: '#EBEBF0', fill: 'rgba(118,118,128,0.20)', fill2: 'rgba(118,118,128,0.34)', sep: 'rgba(60,60,67,0.62)',
  label2: '#3C3C43', label3: 'rgba(60,60,67,0.72)', accent: '#96191F', accentFill: '#A4212A', accentSoft: '#FCE4E4',
  ok: '#0F5029', okSoft: '#DDF1E4', warn: '#5B3500', warnSoft: '#FFECC4', inverse: '#000000',
  glass: 'rgba(255,255,255,0.95)', glassEdge: 'rgba(0,0,0,0.6)', glassLine: 'rgba(0,0,0,0.6)', edge: 'rgba(0,0,0,0.6)',
};
const darkHigh: Palette = {
  ...dark, cell: '#242426', inset: '#363638', photo: '#404043', photoIn: '#404043', fill: 'rgba(118,118,128,0.26)', fill2: 'rgba(118,118,128,0.40)', seg: '#FFFFFF', onSeg: '#000000', sep: 'rgba(180,180,190,0.62)',
  label2: '#E2E2E7', label3: 'rgba(235,235,245,0.72)', accent: '#FFB4B6', accentFill: '#B3262D', accentSoft: '#3A1114',
  ok: '#94EAB8', okSoft: '#0E2A1B', warn: '#FFDC9A', warnSoft: '#2F2106', glass: 'rgba(36,36,38,0.96)', glassEdge: 'rgba(255,255,255,0.66)', glassLine: 'rgba(255,255,255,0.66)', edge: 'rgba(255,255,255,0.66)', card: '#242426',
};

/** In a sheet, dark surfaces move one level up so the sheet stands out from the page behind it. */
const lift = (p: Palette): Palette => ({ ...p, bg: p.cell, cell: p.inset, inset: p.photoIn });

export const PALETTES = { light, dark, lightHigh, darkHigh, darkSheet: lift(dark), darkHighSheet: lift(darkHigh) };
export type PaletteName = keyof typeof PALETTES;
export const paletteFor = (isDark: boolean, high: boolean, sheet = false): PaletteName =>
  isDark ? (high ? (sheet ? 'darkHighSheet' : 'darkHigh') : sheet ? 'darkSheet' : 'dark') : high ? 'lightHigh' : 'light';
