// Japanese accent text used in the design. The bundled Japanese fonts are subset to exactly these characters
// (scripts/subset-fonts.py reads this file), so add new Japanese words here.
export const JP = {
  tagline: ['選び抜いた︑', '日本の品質︒'], // vertical text, using the vertical comma/full stop forms
  fit: '適合',
  fitParts: '適合パーツ',
  garage: 'マイガレージ',
  categories: 'カテゴリー',
  recommended: 'おすすめ',
  allParts: '全パーツ',
  cart: 'カート',
  receive: '受取方法',
  payment: 'お支払い',
  contact: 'お客様情報',
  orders: '注文履歴',
  order: 'ご注文',
  account: 'マイページ',
  language: '言語',
  trade: '業者様',
  search: '検索',
  thanks: 'ありがとうございます',
  quality: '日本品質',
  received: '受付',
  transfer: 'お振込', slip: '振込明細', myCar: '愛車登録', registered: '登録',
  member: '会員', points: 'ポイント', rank: '会員ランク', tierMarks: '梅竹松金銀銅',
  cat: { suspension: '足回り', drivetrain: '駆動系', steering: 'ステアリング', brakes: 'ブレーキ', engine: 'エンジン', oils: 'オイル' } as Record<string, string>,
};
