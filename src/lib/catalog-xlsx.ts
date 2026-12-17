// Product list as an Excel workbook: the import template (empty, or filled with the current products so staff can
// edit and upload it again), and reading an uploaded workbook back into rows for the importer.
import 'server-only';
import ExcelJS from 'exceljs';
import { q } from './db';
import { VEHICLE_ORDER_SQL } from './vehicles-my';

/** Columns in order: key (what the importer reads), label shown to staff, width, help. */
export const COLS: [string, string, number, string][] = [
  ['sku', 'Part no. 零件号 *', 16, 'Your NIKKEN part number. Existing part numbers are updated, new ones added.'],
  ['brand', 'Brand 品牌', 12, 'NIKKEN or another brand you sell.'],
  ['category', 'Category 分类 *', 14, 'Pick from the list.'],
  ['line', 'Line 系列', 12, 'For example ULTIMAX. Optional.'],
  ['name_en', 'Name (English) *', 34, ''],
  ['name_zh', 'Name 中文', 24, ''],
  ['name_ms', 'Name BM', 30, ''],
  ['retail', 'Retail RM 零售价 *', 12, 'Per piece, in RM.'],
  ['workshop', 'Workshop RM 车行价', 13, 'Per piece. Empty = retail price.'],
  ['shop', 'Parts shop RM 门市店价', 14, 'Per piece. Empty = workshop price.'],
  ['sided', 'Left/right? 分左右', 11, 'Yes if sold as left / right (customers can order a pair).'],
  ['stock', 'Stock 库存', 9, 'Pieces in stock.'],
  ['warranty', 'Warranty 保修', 20, 'For example 12 months / 20,000 km.'],
  ['oem', 'OEM no. 原厂号', 30, 'Original part numbers, separated by |. Customers can search by them.'],
  ['fits', 'Fits 适用车款', 60, 'Codes from the Cars sheet, separated by ; — e.g. Perodua Myvi 1.5 CVT (2017–). Leave empty if it fits no car.'],
  ['features_en', 'Selling points (English)', 34, 'One per line (Alt+Enter in a cell).'],
  ['features_zh', 'Selling points 中文', 26, 'One per line.'],
  ['features_ms', 'Selling points BM', 30, 'One per line.'],
  ['image_url', 'Photo link 图片网址', 30, 'Optional https:// link. Or add the photo later on the product page.'],
];
const RED = 'FFCE3339', GREY = 'FFF2F2F4';
const carCode = (v: { make: string; model: string; engine: string; trans: string; years: string }) =>
  `${v.make} ${v.model}${v.engine ? ` ${v.engine}` : ''}${v.trans ? ` ${v.trans}` : ''}${v.years ? ` (${v.years})` : ''}`;

export async function productWorkbook(withProducts: boolean) {
  const [cats, brands, cars] = await Promise.all([
    q<{ key: string; name_en: string; name_zh: string }>('SELECT key, name_en, name_zh FROM categories ORDER BY sort'),
    q<{ name: string }>('SELECT name FROM brands ORDER BY sort, name'),
    q<any>(`SELECT id, make, model, years, gen, engine, cc, trans FROM vehicles ORDER BY ${VEHICLE_ORDER_SQL}`),
  ]);
  const wb = new ExcelJS.Workbook();
  wb.creator = 'Nikken Select';

  // 1. Products
  const ws = wb.addWorksheet('Products', { views: [{ state: 'frozen', xSplit: 1, ySplit: 2 }] });
  ws.columns = COLS.map(([key, , width]) => ({ key, width }));
  const keys = ws.getRow(1), labels = ws.getRow(2);
  COLS.forEach(([key, label, , help], i) => {
    const k = keys.getCell(i + 1), l = labels.getCell(i + 1);
    k.value = key; k.font = { size: 8, color: { argb: 'FF8A8A8E' } };
    l.value = label; l.font = { bold: true, color: { argb: 'FFFFFFFF' } }; l.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: RED } };
    l.alignment = { vertical: 'middle', wrapText: true };
    if (help) l.note = help;
  });
  labels.height = 32;
  if (withProducts) {
    const rows = await q<any>(`SELECT p.*, b.name AS brand, c.key AS category FROM products p
      LEFT JOIN brands b ON b.id = p.brand_id LEFT JOIN categories c ON c.id = p.category_id WHERE p.active ORDER BY p.sort, p.id`);
    const fits = await q<{ product_id: number; vehicle_id: number }>('SELECT product_id, vehicle_id FROM fitments');
    const byId = new Map(cars.map((v: any) => [v.id, v]));
    for (const p of rows) {
      ws.addRow({
        sku: p.sku, brand: p.brand, category: p.category, line: p.line, name_en: p.name_en, name_zh: p.name_zh, name_ms: p.name_ms,
        retail: p.retail_price / 100, workshop: p.trade_price ? p.trade_price / 100 : null, shop: p.shop_price ? p.shop_price / 100 : null,
        sided: p.sided ? 'Yes' : 'No', stock: p.stock, warranty: p.warranty, oem: String(p.oem || '').split('\n').filter(Boolean).join(' | '),
        fits: fits.filter(f => f.product_id === p.id).map(f => byId.get(f.vehicle_id)).filter(Boolean).map(carCode).join('; '),
        features_en: p.features_en, features_zh: p.features_zh, features_ms: p.features_ms, image_url: /^https?:/.test(p.image_url) ? p.image_url : '',
      });
    }
  }
  const last = Math.max(ws.rowCount, 2) + 500;
  for (let r = 3; r <= last; r++) {
    const row = ws.getRow(r);
    row.getCell('category').dataValidation = { type: 'list', allowBlank: true, formulae: [`"${cats.map(c => c.key).join(',')}"`] };
    row.getCell('brand').dataValidation = { type: 'list', allowBlank: true, showErrorMessage: false, formulae: [`"${brands.map(b => b.name).join(',')}"`] };
    row.getCell('sided').dataValidation = { type: 'list', allowBlank: true, formulae: ['"Yes,No"'] };
    for (const k of ['retail', 'workshop', 'shop']) row.getCell(k).numFmt = '#,##0.00';
    for (const k of ['fits', 'oem', 'features_en', 'features_zh', 'features_ms']) row.getCell(k).alignment = { wrapText: true, vertical: 'top' };
  }
  ws.autoFilter = { from: { row: 2, column: 1 }, to: { row: 2, column: COLS.length } };

  // 2. Cars: every car with the code to copy into "Fits"
  const cs = wb.addWorksheet('Cars', { views: [{ state: 'frozen', ySplit: 1 }] });
  cs.columns = [
    { header: 'Make', key: 'make', width: 14 }, { header: 'Model', key: 'model', width: 18 }, { header: 'Generation', key: 'gen', width: 22 },
    { header: 'Years (Malaysia)', key: 'years', width: 14 }, { header: 'Engine', key: 'engine', width: 16 }, { header: 'cc', key: 'cc', width: 7 },
    { header: 'Gearbox', key: 'trans', width: 16 }, { header: 'Fits code — copy into Products → Fits', key: 'code', width: 52 },
  ];
  cs.getRow(1).font = { bold: true, color: { argb: 'FFFFFFFF' } };
  cs.getRow(1).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: RED } };
  for (const v of cars) cs.addRow({ ...v, cc: v.cc || null, code: carCode(v) });
  cs.autoFilter = { from: { row: 1, column: 1 }, to: { row: 1, column: 8 } };

  // 3. How to
  const hs = wb.addWorksheet('How to 说明');
  hs.getColumn(1).width = 110;
  const lines = [
    ['Nikken Select — product import 产品导入', true],
    ['1. Fill one row per part on the Products sheet, from row 3. Columns with * are required. 每个零件一行，从第 3 行开始，带 * 的必填。'],
    ['2. Prices are per piece in RM. For left/right parts, customers can order a pair at twice the price. 价格以「件」计；分左右的零件，顾客买一对就是两倍。'],
    ['3. Fits: filter the Cars sheet (make, model, years), copy the codes from its last column, separate them with ; . 适用车款：在 Cars 表筛选，复制最后一栏的代码，用 ; 分开。'],
    ['   A code without engine or gearbox (e.g. Perodua Myvi (2017–)) links every engine and gearbox of that generation. 不写引擎和波箱的代码，会对应那一代的全部版本。'],
    ['4. OEM numbers: separate them with | (e.g. 48510-0D370 | 48510-BZ010). OEM 号码用 | 分开。'],
    ['5. Upload: Admin → Import → choose this file → Import. Existing part numbers are updated; their Fits are replaced by this sheet. 上传后：已有的零件号会被更新，适用车款以表格为准。'],
    ['6. Download "Current products" to change prices, stock or fitment of what is already in the shop, then upload it again. 要改价格、库存或适用车款，先下载「现有产品」，改好再上传。'],
    ['Photos: add an https:// link, or upload the photo on each product page afterwards. 图片可以填网址，或之后在产品页上传。'],
  ] as [string, boolean?][];
  lines.forEach(([t, b], i) => { const c = hs.getCell(i + 1, 1); c.value = t; c.alignment = { wrapText: true }; if (b) c.font = { bold: true, size: 14 }; });
  hs.getCell(1, 1).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: GREY } };

  wb.views = [{ x: 0, y: 0, width: 12000, height: 8000, firstSheet: 0, activeTab: 0, visibility: 'visible' }];
  return Buffer.from(await wb.xlsx.writeBuffer());
}

/** Reads the Products sheet (or the first sheet) of an uploaded workbook into rows of text, header row first. */
export async function readWorkbook(buf: ArrayBuffer): Promise<string[][]> {
  const wb = new ExcelJS.Workbook();
  await wb.xlsx.load(buf);
  const ws = wb.getWorksheet('Products') || wb.worksheets[0];
  if (!ws) return [];
  const text = (v: any): string => {
    if (v == null) return '';
    if (typeof v === 'object') {
      if ('result' in v) return text(v.result);
      if ('richText' in v) return v.richText.map((r: any) => r.text).join('');
      if ('text' in v) return String(v.text);
      if (v instanceof Date) return v.toISOString().slice(0, 10);
      if ('hyperlink' in v) return String(v.hyperlink);
    }
    return String(v);
  };
  const rows: string[][] = [];
  ws.eachRow({ includeEmpty: false }, row => {
    const cells: string[] = [];
    for (let i = 1; i <= Math.max(row.cellCount, COLS.length); i++) cells.push(text(row.getCell(i).value).trim());
    if (cells.some(Boolean)) rows.push(cells);
  });
  // the header is the row that names the columns (sku …); the label row under it is skipped
  const h = rows.findIndex(r => r.map(c => c.toLowerCase()).includes('sku'));
  if (h < 0) return [];
  return [rows[h], ...rows.slice(h + 1).filter(r => !/零件号|^part no/i.test(r[rows[h].map(c => c.toLowerCase()).indexOf('sku')] || ''))];
}
