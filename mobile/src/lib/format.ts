/** Money is stored in sen (RM 1 = 100). The space does not break, so an amount stays on one line. */
export const rm = (sen: number) =>
  'RM\u00a0' + (sen / 100).toLocaleString('en-MY', { minimumFractionDigits: sen % 100 ? 2 : 0, maximumFractionDigits: 2 });

const LOCALE = { en: 'en-MY', zh: 'zh-CN', ms: 'ms-MY' };
/** 31 Dec · 12月31日 · 31 Dis, with the year when it is not this year. */
export const dayOf = (at: string, lang: keyof typeof LOCALE) => {
  const d = new Date(at);
  return d.toLocaleDateString(LOCALE[lang], { day: 'numeric', month: 'short', ...(d.getFullYear() === new Date().getFullYear() ? {} : { year: 'numeric' }) });
};
/** Years of a car: "2014–2023" → "2014 – 2023", still sold "2022–" → "2022 – now". */
export const yearSpan = (years: string, now: string) => (years.endsWith('–') ? `${years.slice(0, -1)} – ${now}` : years.replace('–', ' – '));
/** Text that only breaks at a comma: used for "1.3 AT 4-speed, 1.5 CVT". */
export const whole = (s: string) => s.replace(/ /g, '\u00a0').replace(/-/g, '\u2011');
