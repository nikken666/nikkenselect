// Every word on screen, in the three languages. Line and supers chosen by the owner on 22 Dec 2026.
// Product claims ("Japanese standard", "Made in Japan") stay off screen until NIKKEN confirms them in writing.
export type Lang = 'zh' | 'en' | 'ms';

type Copy = {
  /** Shot 9: product names, in the order they appear. */
  products: [string, string, string, string];
  /** Shot 10: three supers over the close-ups, naming the part on screen (no product claims). */
  supers: [string, string, string];
  /** Shot 11: the one voice-over line, also shown as a subtitle. */
  line: string;
  /** Shot 12: under the logo. */
  tagline: string;
  app: string;
  /** Small print on the driving shots. */
  disclaimer: string;
};

export const COPY: Record<Lang, Copy> = {
  zh: {
    products: ['避震器', '下摆臂', '驱动轴', '平衡杆'],
    supers: ['避震器顶座', '下摆臂胶套', '驱动轴防尘套'],
    line: '稳，是装出来的。',
    tagline: '稳，是装出来的。',
    app: '车行和门市店，在 Nikken Select 订货',
    disclaimer: 'AI 生成画面，仅作示意',
  },
  en: {
    products: ['Shock Absorber', 'Control Arm', 'Drive Shaft', 'Stabilizer Link'],
    supers: ['Strut top mount', 'Control arm bushing', 'CV boot'],
    line: 'Steady is built in.',
    tagline: 'Steady is built in.',
    app: 'Workshops and parts shops order on Nikken Select',
    disclaimer: 'AI-generated imagery, for illustration',
  },
  ms: {
    products: ['Penyerap Hentak', 'Lengan Kawalan', 'Aci Pemacu', 'Penyambung Penstabil'],
    supers: ['Strut top mount', 'Bushing lengan kawalan', 'But CV'],
    line: 'Kukuh bermula dari pemasangan.',
    tagline: 'Kukuh bermula dari pemasangan.',
    app: 'Bengkel dan kedai alat ganti pesan di Nikken Select',
    disclaimer: 'Imej janaan AI, untuk ilustrasi',
  },
};

export const SITE = 'www.nikkenauto.jp';
