// Every word on screen, in the three languages. Product claims stay marked until NIKKEN confirms them in writing.
export type Lang = 'zh' | 'en' | 'ms';

type Copy = {
  /** Shot 9: product names, in the order they appear. */
  products: [string, string, string, string];
  /** Shot 10: three supers over the close-ups. TO CONFIRM: only claims NIKKEN can prove. */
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
    supers: ['日本标准', '精准配合', '经久耐用'],
    line: '稳，是装出来的。',
    tagline: '稳，是装出来的。',
    app: '车行和门市店，在 Nikken Select 订货',
    disclaimer: 'AI 生成画面，仅作示意',
  },
  en: {
    products: ['Shock Absorber', 'Control Arm', 'Drive Shaft', 'Stabilizer Link'],
    supers: ['Japanese standard', 'Precise fit', 'Built to last'],
    line: 'Built to hold the road.',
    tagline: 'Built to hold the road.',
    app: 'Workshops and parts shops order on Nikken Select',
    disclaimer: 'AI-generated imagery, for illustration',
  },
  ms: {
    products: ['Penyerap Hentak', 'Lengan Kawalan', 'Aci Pemacu', 'Penyambung Penstabil'],
    supers: ['Piawaian Jepun', 'Padanan tepat', 'Tahan lama'],
    line: 'Kukuh di setiap jalan.',
    tagline: 'Kukuh di setiap jalan.',
    app: 'Bengkel dan kedai alat ganti pesan di Nikken Select',
    disclaimer: 'Imej janaan AI, untuk ilustrasi',
  },
};

export const SITE = 'www.nikkenauto.jp';
