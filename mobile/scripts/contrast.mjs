// Checks the app's colours: node scripts/contrast.mjs  (needs Node 22.18+ / 24, which can read TypeScript files)
// Text up to 17 pt needs 4.5:1, icons and control shapes 3:1; with Increase Contrast, text needs 7:1 (Apple HIG, WCAG 2.2).
import { PALETTES } from '../src/lib/palette.ts';

const rgba = c => {
  if (c.startsWith('#')) return [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)).concat(1);
  return c.match(/[\d.]+/g).map(Number);
};
const over = (top, under) => { const [a, b] = [rgba(top), rgba(under)]; return 'rgba(' + [0, 1, 2].map(i => a[i] * a[3] + b[i] * (1 - a[3])).join(',') + ',1)'; };
const lum = c => { const [r, g, b] = rgba(c).map(v => { v /= 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m); return (x + 0.05) / (y + 0.05); };

let bad = 0, n = 0;
for (const [name, p] of Object.entries(PALETTES)) {
  const high = /High/.test(name), text = high ? 7 : 4.5;
  const pairs = [];
  const T = (fg, bg, label, need = text) => pairs.push([label, ratio(over(fg, bg), bg), need]);
  for (const g of ['bg', 'cell', 'inset', 'photo', 'photoIn']) { T(p.label, p[g], `label on ${g}`); T(p.label2, p[g], `label2 on ${g}`); }
  for (const g of ['bg', 'cell']) {
    T(p.accent, p[g], `accent on ${g}`); T(p.ok, p[g], `ok on ${g}`); T(p.warn, p[g], `warn on ${g}`);
    const f = over(p.fill, p[g]), f2 = over(p.fill2, p[g]);
    T(p.label, f, `label on fill/${g}`); T(p.label2, f, `label2 on fill/${g}`); T(p.accent, f, `red icon on fill/${g}`, 3); T(p.label, f2, `label on pressed fill/${g}`, 4.5);
    // a red button is known by its white text; with Increase Contrast it also gets an outline
    if (high) T(p.edge, p[g], `button outline on ${g}`, 3); else if (g === 'bg') T(p.accentFill, p[g], 'red button against bg', 3);
  }
  T(p.onSeg, p.seg, 'selected segment');
  T('#FFFFFF', p.accentFill, 'white on red button', high ? 6 : 4.5);
  T(p.accent, p.accentSoft, 'accent on accentSoft'); T(p.label, p.accentSoft, 'label on accentSoft'); T(p.label2, p.accentSoft, 'label2 on accentSoft');
  T(p.ok, p.okSoft, 'ok on okSoft'); T(p.warn, p.warnSoft, 'warn on warnSoft'); T(p.label, p.okSoft, 'label on okSoft'); T(p.label2, p.okSoft, 'label2 on okSoft');
  T(p.onInverse, p.inverse, 'selected filter'); T('#FFFFFF', p.card, 'white on member card'); T('#D1D1D6', p.card, 'grey on member card');
  // floating bars over the lightest and darkest content that can scroll underneath
  for (const under of ['#FFFFFF', '#000000', '#CE3339']) { const s = over(p.glass, under); T(p.label, s, `label on glass over ${under}`); T(p.accent, s, `accent on glass over ${under}`, 3); }
  const fails = pairs.filter(([, r, need]) => r < need); n += pairs.length; bad += fails.length;
  const min = pairs.reduce((a, b) => (b[1] / b[2] < a[1] / a[2] ? b : a));
  console.log(`${name.padEnd(14)} ${pairs.length} pairs, ${fails.length} too low; tightest: ${min[0]} ${min[1].toFixed(2)}:1 (needs ${min[2]})`);
  for (const [l, r, need] of fails) console.log(`   ✗ ${l}  ${r.toFixed(2)}:1, needs ${need}`);
}
console.log(bad ? `${bad} of ${n} pairs fail` : `all ${n} pairs pass`); process.exit(bad ? 1 : 0);
