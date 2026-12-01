// First-run sample data so the shop is usable straight away. Everything here is SAMPLE data:
// replace prices, fitment, addresses and the WhatsApp number in /admin before going live.
import type { DB } from './db';

const F = (a: string[]) => a.join('\n');

export async function seedIfEmpty(db: DB) {
  const [{ n }] = await db.query<{ n: number }>('SELECT count(*)::int AS n FROM brands');
  if (n > 0) return;
  await db.query(`INSERT INTO brands (name, sort) VALUES ('NIKKEN', 1)`);
  const cats: [string, string, string, string][] = [
    ['suspension', 'Suspension', '悬挂', 'Suspensi'], ['drivetrain', 'Drivetrain', '传动', 'Pacuan'], ['steering', 'Steering', '转向', 'Stereng'],
    ['brakes', 'Brakes', '刹车', 'Brek'], ['engine', 'Engine', '引擎', 'Enjin'], ['oils', 'Oils & fluids', '机油与油液', 'Minyak & cecair'],
  ];
  for (const [i, c] of cats.entries()) await db.query('INSERT INTO categories (key, name_en, name_zh, name_ms, sort) VALUES ($1,$2,$3,$4,$5)', [...c, i]);
  const P = [
    ['NK-ULX-FS', 'suspension', 'ULTIMAX', 'ULTIMAX Heavy Duty Front Strut', 'ULTIMAX 加强型前避震器', 'Strut Depan ULTIMAX Heavy Duty',
      F(['Reinforced heavy-duty build', 'Japanese oil seals', 'High-grade damping oil']), F(['加强型重载结构', '日本油封', '高品质避震油']), F(['Binaan tugas berat diperkukuh', 'Pengedap minyak Jepun', 'Minyak peredam gred tinggi']),
      '/products/nikken-front.webp', 28900, 21500, true],
    ['NK-ULX-RS', 'suspension', 'ULTIMAX', 'ULTIMAX Heavy Duty Rear Shock Absorber', 'ULTIMAX 加强型后避震器', 'Penyerap Hentak Belakang ULTIMAX Heavy Duty',
      F(['Reinforced heavy-duty build', 'Japanese oil seals', 'Built on original OEM tooling']), F(['加强型重载结构', '日本油封', '原厂模具制造']), F(['Binaan tugas berat diperkukuh', 'Pengedap minyak Jepun', 'Dibuat dengan acuan OEM asal']),
      '/products/nikken-rear.webp', 16900, 12500, true],
    ['NK-ULX-LA', 'suspension', 'ULTIMAX', 'ULTIMAX Heavy Duty Lower Arm', 'ULTIMAX 加强型下摆臂', 'Lengan Bawah ULTIMAX Heavy Duty',
      F(['Thicker pressed steel', 'Pre-fitted bushes and ball joint', 'Built on original OEM tooling']), F(['加厚冲压钢板', '已装好衬套和球头', '原厂模具制造']), F(['Keluli tekan lebih tebal', 'Bus dan sendi bebola dipasang siap', 'Dibuat dengan acuan OEM asal']),
      '/products/nikken-arm.webp', 19900, 14800, true],
    ['NK-DS', 'drivetrain', '', 'NIKKEN Drive Shaft Assembly', 'NIKKEN 驱动轴总成', 'Aci Pemacu NIKKEN',
      F(['Complete assembly, ready to fit', 'Sealed CV joints with grease', 'Balanced for smooth driving']), F(['完整总成，直接安装', '密封等速万向节，已加注润滑脂', '动平衡校正，行驶平顺']), F(['Pemasangan lengkap, sedia dipasang', 'Sendi CV bertutup dengan gris', 'Diimbang untuk pemanduan lancar']),
      '/products/nikken-shaft.webp', 32900, 24900, true],
    ['NK-EPS', 'steering', '', 'NIKKEN Electric Power Steering Rack', 'NIKKEN 电动助力转向机', 'Rak Stereng Kuasa Elektrik NIKKEN',
      F(['Complete electric rack', 'Factory tested before dispatch', 'Direct fit, no modification']), F(['完整电动转向机', '出厂前逐台测试', '直接安装，无需改装']), F(['Rak elektrik lengkap', 'Diuji di kilang sebelum dihantar', 'Terus pasang, tiada ubah suai']),
      '/products/nikken-rack.webp', 129000, 99000, false],
  ] as const;
  const SHOP: Record<string, number> = { 'NK-ULX-FS': 19500, 'NK-ULX-RS': 11300, 'NK-ULX-LA': 13400, 'NK-DS': 22500, 'NK-EPS': 89000 };
  for (const [i, p] of P.entries()) {
    await db.query(`INSERT INTO products (sku, brand_id, category_id, line, name_en, name_zh, name_ms, features_en, features_zh, features_ms, image_url, retail_price, trade_price, sided, stock, warranty, sort)
      VALUES ($1, (SELECT id FROM brands WHERE name='NIKKEN'), (SELECT id FROM categories WHERE key=$2), $3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13, 20, '12 months / 20,000 km', $14)`,
      [p[0], p[1], p[2], p[3], p[4], p[5], p[6], p[7], p[8], p[9], p[10], p[11], p[12], i]);
    await db.query('UPDATE products SET shop_price=$1 WHERE sku=$2', [SHOP[p[0]] || 0, p[0]]);
  }
  const V: [string, string, string, string[]][] = [
    ['Perodua', 'Myvi', '2018–', ['NK-ULX-FS', 'NK-ULX-RS', 'NK-ULX-LA', 'NK-DS', 'NK-EPS']],
    ['Perodua', 'Axia', '2014–2022', ['NK-ULX-FS', 'NK-ULX-RS', 'NK-ULX-LA', 'NK-DS']],
    ['Perodua', 'Bezza', '2016–', ['NK-ULX-FS', 'NK-ULX-RS', 'NK-ULX-LA', 'NK-DS']],
    ['Perodua', 'Alza', '2022–', ['NK-ULX-FS', 'NK-ULX-RS', 'NK-ULX-LA']],
    ['Proton', 'Saga', '2016–', ['NK-ULX-FS', 'NK-ULX-RS', 'NK-ULX-LA', 'NK-DS']],
    ['Proton', 'Persona', '2016–', ['NK-ULX-FS', 'NK-ULX-RS', 'NK-ULX-LA', 'NK-DS']],
    ['Proton', 'Iriz', '2014–', ['NK-ULX-FS', 'NK-ULX-RS', 'NK-ULX-LA']],
    ['Honda', 'City', '2020–', ['NK-ULX-FS', 'NK-ULX-RS', 'NK-ULX-LA', 'NK-EPS']],
    ['Toyota', 'Vios', '2019–', ['NK-ULX-FS', 'NK-ULX-RS', 'NK-ULX-LA', 'NK-DS', 'NK-EPS']],
  ];
  for (const [i, [make, model, years, skus]] of V.entries()) {
    const [{ id }] = await db.query<{ id: number }>('INSERT INTO vehicles (make, model, years, sort) VALUES ($1,$2,$3,$4) RETURNING id', [make, model, years, i]);
    for (const s of skus) await db.query('INSERT INTO fitments (product_id, vehicle_id) SELECT id, $2 FROM products WHERE sku=$1', [s, id]);
  }
  await db.query(`INSERT INTO pickup_points (name, address, hours, sort) VALUES ('NIKKEN HQ', 'Address to be added', 'Mon–Sat 9:00–18:00', 0), ('NIKKEN Warehouse', 'Address to be added', 'Mon–Fri 9:00–17:00', 1)`);
  const S: Record<string, string> = {
    whatsapp: '', ship_peninsular: '1500', ship_east: '2500', free_ship_over: '0',
    bank_details: 'NIKKEN Marketing Sdn Bhd\nBank: (to be added)\nAccount no.: (to be added)',
    notice: 'Sample prices and fitment. Update them in the admin before going live.',
  };
  for (const [k, v] of Object.entries(S)) await db.query('INSERT INTO settings (key, value) VALUES ($1,$2) ON CONFLICT (key) DO NOTHING', [k, v]);
}
