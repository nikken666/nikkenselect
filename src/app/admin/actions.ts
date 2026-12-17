'use server';
// Every admin action checks the staff session itself: server actions are reachable directly.
import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { saveUpload, IMAGE_TYPES } from '@/lib/uploads';
import { readWorkbook } from '@/lib/catalog-xlsx';
import { q, one } from '@/lib/db';
import { isAdmin, startAdmin, endAdmin, adminPasswordOk } from '@/lib/auth';
import { ORDER_STATUS, getOrder, splitOem } from '@/lib/shop';
import { pushOrderUpdate } from '@/lib/push';

async function guard() { if (!(await isAdmin())) redirect('/admin/login'); }
const s = (fd: FormData, k: string) => String(fd.get(k) ?? '').trim();
const sen = (v: string) => Math.round(parseFloat(v.replace(/[^\d.]/g, '') || '0') * 100);

export async function login(fd: FormData) {
  if (!adminPasswordOk(s(fd, 'password'))) redirect('/admin/login?e=1');
  await startAdmin(); redirect('/admin');
}
export async function logout() { endAdmin(); redirect('/admin/login'); }

export async function updateOrder(fd: FormData) {
  await guard();
  const id = +s(fd, 'id'), status = s(fd, 'status'), pay = s(fd, 'pay_status');
  if (!(ORDER_STATUS as readonly string[]).includes(status) || !['paid', 'unpaid'].includes(pay)) throw new Error('bad status');
  const before = await one<{ status: string; pay_status: string }>('SELECT status, pay_status FROM orders WHERE id=$1', [id]);
  await q('UPDATE orders SET status=$1, pay_status=$2, staff_note=$3, updated_at=now() WHERE id=$4', [status, pay, s(fd, 'staff_note'), id]);
  if (before && (before.status !== status || before.pay_status !== pay)) {
    const o = await getOrder('id', id);
    if (o?.push_token) await pushOrderUpdate(o, before.status !== status ? status : pay === 'paid' ? 'paid' : '');
  }
  revalidatePath('/admin'); redirect(`/admin/orders/${id}?saved=1`);
}

async function saveImage(file: File | null): Promise<string | null> {
  if (!file || !file.size) return null;
  try { return await saveUpload(file, 'products', { maxBytes: 4_000_000, types: IMAGE_TYPES }); }
  catch { throw new Error('Image must be PNG, JPG or WebP under 4 MB'); }
}

export async function saveProduct(fd: FormData) {
  await guard();
  const id = s(fd, 'id');
  const brand = s(fd, 'brand') || 'NIKKEN';
  await q('INSERT INTO brands (name) VALUES ($1) ON CONFLICT (name) DO NOTHING', [brand]);
  const img = (await saveImage(fd.get('image') as File | null)) ?? s(fd, 'image_url');
  const vals = [s(fd, 'sku'), brand, s(fd, 'category'), s(fd, 'line'), s(fd, 'name_en'), s(fd, 'name_zh'), s(fd, 'name_ms'),
    s(fd, 'features_en'), s(fd, 'features_zh'), s(fd, 'features_ms'), img, sen(s(fd, 'retail')), sen(s(fd, 'trade')), sen(s(fd, 'shop')),
    fd.get('sided') === 'on', parseInt(s(fd, 'stock') || '0') || 0, s(fd, 'warranty'), fd.get('active') === 'on', parseInt(s(fd, 'sort') || '0') || 0, splitOem(s(fd, 'oem')).join('\n')];
  if (!vals[0] || !vals[4]) throw new Error('Part number and English name are required');
  let pid: number;
  if (id === 'new') {
    const [r] = await q<{ id: number }>(`INSERT INTO products (sku, brand_id, category_id, line, name_en, name_zh, name_ms, features_en, features_zh, features_ms, image_url, retail_price, trade_price, shop_price, sided, stock, warranty, active, sort, oem)
      VALUES ($1,(SELECT id FROM brands WHERE name=$2),(SELECT id FROM categories WHERE key=$3),$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19,$20) RETURNING id`, vals);
    pid = r.id;
  } else {
    pid = +id;
    await q(`UPDATE products SET sku=$1, brand_id=(SELECT id FROM brands WHERE name=$2), category_id=(SELECT id FROM categories WHERE key=$3), line=$4, name_en=$5, name_zh=$6, name_ms=$7,
      features_en=$8, features_zh=$9, features_ms=$10, image_url=$11, retail_price=$12, trade_price=$13, shop_price=$14, sided=$15, stock=$16, warranty=$17, active=$18, sort=$19, oem=$20 WHERE id=$21`, [...vals, pid]);
  }
  const vs = fd.getAll('vehicles').map(Number).filter(Boolean);
  await q('DELETE FROM fitments WHERE product_id=$1', [pid]);
  for (const v of vs) await q('INSERT INTO fitments (product_id, vehicle_id) VALUES ($1,$2) ON CONFLICT DO NOTHING', [pid, v]);
  revalidatePath('/'); redirect(`/admin/products?saved=${pid}`);
}
export async function deleteProduct(fd: FormData) {
  await guard();
  const id = +s(fd, 'id');
  const used = await one('SELECT 1 FROM order_items WHERE product_id=$1 LIMIT 1', [id]);
  if (used) await q('UPDATE products SET active=false WHERE id=$1', [id]); else await q('DELETE FROM products WHERE id=$1', [id]);
  revalidatePath('/'); redirect('/admin/products');
}

export async function addVehicle(fd: FormData) {
  await guard();
  if (s(fd, 'make') && s(fd, 'model')) await q('INSERT INTO vehicles (make, model, years, gen, engine, cc, trans) VALUES ($1,$2,$3,$4,$5,$6,$7) ON CONFLICT DO NOTHING', [s(fd, 'make'), s(fd, 'model'), s(fd, 'years'), s(fd, 'gen'), s(fd, 'engine'), parseInt(s(fd, 'cc')) || 0, s(fd, 'trans')]);
  redirect('/admin/vehicles');
}
export async function deleteVehicle(fd: FormData) { await guard(); await q('DELETE FROM vehicles WHERE id=$1', [+s(fd, 'id')]); redirect('/admin/vehicles'); }

export async function setCustomer(fd: FormData) {
  await guard();
  const st = s(fd, 'status');
  if (!['approved', 'rejected', 'pending'].includes(st)) throw new Error('bad status');
  await q('UPDATE customers SET status=$1 WHERE id=$2', [st, +s(fd, 'id')]);
  redirect('/admin/trade');
}

export async function saveSettings(fd: FormData) {
  await guard();
  const kv: Record<string, string> = { whatsapp: s(fd, 'whatsapp'), ship_peninsular: String(sen(s(fd, 'ship_peninsular'))), ship_east: String(sen(s(fd, 'ship_east'))),
    free_ship_over: String(sen(s(fd, 'free_ship_over'))), online_fee_pct: String(Math.max(0, parseFloat(s(fd, 'online_fee_pct')) || 0)), online_fee_fixed: String(sen(s(fd, 'online_fee_fixed'))), bank_details: s(fd, 'bank_details'), notice: s(fd, 'notice'),
    company_name: s(fd, 'company_name'), company_reg: s(fd, 'company_reg'), company_sst: s(fd, 'company_sst'), company_address: s(fd, 'company_address'), company_phone: s(fd, 'company_phone'), company_email: s(fd, 'company_email') };
  for (const [k, v] of Object.entries(kv)) await q('INSERT INTO settings (key, value) VALUES ($1,$2) ON CONFLICT (key) DO UPDATE SET value=EXCLUDED.value', [k, v]);
  revalidatePath('/'); redirect('/admin/settings?saved=1');
}
export async function savePickup(fd: FormData) {
  await guard();
  const id = s(fd, 'id');
  // "3.1390, 101.6869" or a Google Maps link that contains @lat,lng or q=lat,lng
  const loc = s(fd, 'location'), m = loc.match(/(-?\d{1,2}\.\d+)\s*,\s*(-?\d{1,3}\.\d+)/);
  if (loc && !m) redirect('/admin/settings?e=loc');
  const v = [s(fd, 'name'), s(fd, 'address'), s(fd, 'hours'), fd.get('active') === 'on', m ? +m[1] : null, m ? +m[2] : null];
  if (!v[0]) redirect('/admin/settings');
  if (id === 'new') await q('INSERT INTO pickup_points (name, address, hours, active, lat, lng) VALUES ($1,$2,$3,$4,$5,$6)', v);
  else await q('UPDATE pickup_points SET name=$1, address=$2, hours=$3, active=$4, lat=$5, lng=$6 WHERE id=$7', [...v, +id]);
  revalidatePath('/'); redirect('/admin/settings?saved=1');
}

/** Product import from the Excel template (.xlsx, see src/lib/catalog-xlsx.ts) or a CSV with the same column keys:
 *  sku, brand, category, line, name_en, name_zh, name_ms, retail, workshop ('trade' also read), shop, sided, stock,
 *  warranty, oem (separated by |), fits, features_en/zh/ms, image_url. Existing part numbers are updated.
 *  fits = car codes separated by ";" as on the Cars sheet: "Make Model [Engine] [Gearbox] (Years)". Without engine or
 *  gearbox a code links every version of that model and years. When the column is there it replaces the part's fitment.
 *  Codes that match no car are reported, never added as new cars. */
export async function importCsv(fd: FormData) {
  await guard();
  const f = fd.get('file') as File | null;
  if (!f || !f.size) redirect('/admin/import?e=nofile');
  const xlsx = /\.xlsx$/i.test(f!.name) || /spreadsheetml/.test(f!.type);
  let rows: string[][] = [];
  try { rows = xlsx ? await readWorkbook(await f!.arrayBuffer()) : parseCsv((await f!.text()).replace(/^\uFEFF/, '')); }
  catch { redirect('/admin/import?e=read'); }
  if (!rows.length) redirect('/admin/import?e=empty');
  const head = rows.shift()!.map(h => h.trim().toLowerCase());
  const has = (k: string) => head.includes(k);
  const col = (r: string[], k: string) => (r[head.indexOf(k)] ?? '').trim();
  const yes = (v: string) => /^(1|y|yes|true|是)$/i.test(v);
  let n = 0; const miss = new Set<string>(); const bad: string[] = [];
  for (const r of rows) {
    if (!col(r, 'sku') && !col(r, 'name_en')) continue;
    if (!col(r, 'sku') || !col(r, 'name_en') || !col(r, 'retail')) { bad.push(col(r, 'sku') || col(r, 'name_en')); continue; }
    const brand = col(r, 'brand') || 'NIKKEN';
    await q('INSERT INTO brands (name) VALUES ($1) ON CONFLICT (name) DO NOTHING', [brand]);
    const cat = col(r, 'category').toLowerCase();
    if (cat) await q('INSERT INTO categories (key, name_en) VALUES ($1,$2) ON CONFLICT (key) DO NOTHING', [cat, cat[0].toUpperCase() + cat.slice(1)]);
    const [p] = await q<{ id: number }>(`INSERT INTO products (sku, brand_id, category_id, line, name_en, name_zh, name_ms, retail_price, trade_price, sided, stock, warranty, shop_price)
      VALUES ($1,(SELECT id FROM brands WHERE name=$2),(SELECT id FROM categories WHERE key=$3),$4,$5,$6,$7,$8,$9,$10,$11,$12,$13)
      ON CONFLICT (sku) DO UPDATE SET brand_id=EXCLUDED.brand_id, category_id=EXCLUDED.category_id, line=EXCLUDED.line, name_en=EXCLUDED.name_en,
        name_zh=EXCLUDED.name_zh, name_ms=EXCLUDED.name_ms, retail_price=EXCLUDED.retail_price, trade_price=EXCLUDED.trade_price, shop_price=EXCLUDED.shop_price, sided=EXCLUDED.sided, stock=EXCLUDED.stock, warranty=EXCLUDED.warranty, active=true
      RETURNING id`, [col(r, 'sku'), brand, cat || null, col(r, 'line'), col(r, 'name_en'), col(r, 'name_zh'), col(r, 'name_ms'), sen(col(r, 'retail')), sen(col(r, 'workshop') || col(r, 'trade')),
      yes(col(r, 'sided')), parseInt(col(r, 'stock')) || 0, col(r, 'warranty'), sen(col(r, 'shop'))]);
    if (has('oem')) await q('UPDATE products SET oem=$1 WHERE id=$2', [splitOem(col(r, 'oem').replace(/\s*\|\s*/g, '\n')).join('\n'), p.id]);
    for (const k of ['features_en', 'features_zh', 'features_ms']) if (has(k)) await q(`UPDATE products SET ${k}=$1 WHERE id=$2`, [col(r, k), p.id]);
    if (has('image_url') && /^https:\/\/\S+$/.test(col(r, 'image_url'))) await q('UPDATE products SET image_url=$1 WHERE id=$2', [col(r, 'image_url'), p.id]);
    if (has('fits')) {
      await q('DELETE FROM fitments WHERE product_id=$1', [p.id]);
      for (const v of col(r, 'fits').split(/[;\n]/).map(x => x.trim()).filter(Boolean)) {
        const m = v.match(/^(\S+)\s+(.+?)(?:\s*\(([^)]*)\))?$/);
        if (!m) { miss.add(v); continue; }
        const [make, name, years = ''] = [m[1], m[2].trim(), (m[3] || '').trim().replace(/\s*[-–—]\s*/, '–')];
        const ids = (await q<{ id: number }>(`SELECT id FROM vehicles WHERE lower(make)=lower($1) AND (lower(model)=lower($2) OR lower(model || ' ' || engine)=lower($2) OR lower(model || ' ' || engine || ' ' || trans)=lower($2)) AND ($3 = '' OR years=$3)`, [make, name, years])).map(x => x.id);
        if (!ids.length) { miss.add(v); continue; }
        for (const id of ids) await q('INSERT INTO fitments (product_id, vehicle_id) VALUES ($1,$2) ON CONFLICT DO NOTHING', [p.id, id]);
      }
    }
    n++;
  }
  revalidatePath('/');
  const qs = new URLSearchParams({ n: String(n) });
  if (miss.size) qs.set('miss', [...miss].slice(0, 20).join('\n'));
  if (bad.length) qs.set('bad', bad.slice(0, 20).join('\n'));
  redirect(`/admin/import?${qs}`);
}
function parseCsv(t: string): string[][] {
  const out: string[][] = []; let row: string[] = [], cell = '', inq = false;
  for (let i = 0; i < t.length; i++) {
    const c = t[i];
    if (inq) { if (c === '"') { if (t[i + 1] === '"') { cell += '"'; i++; } else inq = false; } else cell += c; }
    else if (c === '"') inq = true; else if (c === ',') { row.push(cell); cell = ''; }
    else if (c === '\n' || c === '\r') { if (c === '\r' && t[i + 1] === '\n') i++; row.push(cell); cell = ''; if (row.some(x => x.trim())) out.push(row); row = []; }
    else cell += c;
  }
  row.push(cell); if (row.some(x => x.trim())) out.push(row);
  return out;
}

/** Saves the whole price table at once (fields retail_<id>, workshop_<id>, shop_<id>). */
export async function savePrices(fd: FormData) {
  await guard();
  const ids = new Set<number>();
  fd.forEach((_, k) => { const m = k.match(/^(retail|workshop|shop)_(\d+)$/); if (m) ids.add(+m[2]); });
  for (const id of ids) {
    await q('UPDATE products SET retail_price=$1, trade_price=$2, shop_price=$3 WHERE id=$4',
      [sen(s(fd, `retail_${id}`)), sen(s(fd, `workshop_${id}`)), sen(s(fd, `shop_${id}`)), id]);
  }
  revalidatePath('/'); redirect('/admin/prices?saved=1');
}

export async function saveTier(fd: FormData) {
  await guard();
  const id = s(fd, 'id'), name = s(fd, 'name').slice(0, 40), mark = s(fd, 'mark').slice(0, 2);
  const min = Math.max(0, parseInt(s(fd, 'min_points').replace(/[^\d]/g, '') || '0')), pct = Math.min(50, Math.max(0, parseFloat(s(fd, 'discount_pct')) || 0));
  if (!name) redirect('/admin/membership?e=name');
  if (id === 'new') await q('INSERT INTO tiers (name, mark, min_points, discount_pct) VALUES ($1,$2,$3,$4)', [name, mark, min, pct]);
  else await q('UPDATE tiers SET name=$1, mark=$2, min_points=$3, discount_pct=$4 WHERE id=$5', [name, mark, min, pct, +id]);
  revalidatePath('/'); redirect('/admin/membership?saved=1');
}
export async function deleteTier(fd: FormData) {
  await guard();
  await q('DELETE FROM tiers WHERE id=$1', [+s(fd, 'id')]);
  revalidatePath('/'); redirect('/admin/membership?saved=1');
}
export async function saveRules(fd: FormData) {
  await guard();
  const kinds = ['retail', 'workshop', 'shop'].filter(k => fd.get(`kind_${k}`) === 'on').join(',');
  const kv: Record<string, string> = { tier_kinds: kinds, points_per_rm: String(Math.max(0, parseFloat(s(fd, 'points_per_rm')) || 0)), points_months: String(Math.max(0, parseInt(s(fd, 'points_months')) || 0)) };
  for (const [k, v] of Object.entries(kv)) await q('INSERT INTO settings (key, value) VALUES ($1,$2) ON CONFLICT (key) DO UPDATE SET value=EXCLUDED.value', [k, v]);
  revalidatePath('/'); redirect('/admin/membership?saved=1');
}
export async function adjustPoints(fd: FormData) {
  await guard();
  const n = parseInt(s(fd, 'points').replace(/[^\d-]/g, '') || '0');
  if (n) await q('UPDATE customers SET points_adjust = points_adjust + $1, note = trim(note || $2) WHERE id=$3', [n, ` [${new Date().toISOString().slice(0, 10)} ${n > 0 ? '+' : ''}${n} pts${s(fd, 'reason') ? ': ' + s(fd, 'reason').slice(0, 80) : ''}]`, +s(fd, 'id')]);
  redirect(`/admin/trade?k=${s(fd, 'k') || 'workshop'}&saved=1`);
}

/** DuitNow QR shown to customers who pay by bank transfer (upload a new image, or remove it). */
export async function saveDuitNow(fd: FormData) {
  await guard();
  const file = fd.get('qr') as File | null;
  let url: string | null = null;
  if (file && file.size) {
    try { url = await saveUpload(file, 'settings', { maxBytes: 3_000_000, types: IMAGE_TYPES }); }
    catch { redirect('/admin/settings?e=qr'); }
  }
  const kv: Record<string, string> = { duitnow_name: s(fd, 'duitnow_name') };
  if (url) kv.duitnow_qr = url;
  if (fd.get('remove') === 'on') kv.duitnow_qr = '';
  for (const [k, v] of Object.entries(kv)) await q('INSERT INTO settings (key, value) VALUES ($1,$2) ON CONFLICT (key) DO UPDATE SET value=EXCLUDED.value', [k, v]);
  redirect('/admin/settings?saved=1');
}

/** One tap after checking the bank account: mark paid (and confirmed if still new), and tell the customer. */
export async function markPaid(fd: FormData) {
  await guard();
  const id = +s(fd, 'id');
  const before = await one<{ status: string; pay_status: string }>('SELECT status, pay_status FROM orders WHERE id=$1', [id]);
  await q(`UPDATE orders SET pay_status='paid', status=CASE WHEN status='new' THEN 'confirmed' ELSE status END, updated_at=now() WHERE id=$1`, [id]);
  if (before && before.pay_status !== 'paid') { const o = await getOrder('id', id); if (o?.push_token) await pushOrderUpdate(o, 'paid'); }
  revalidatePath('/admin'); redirect(`/admin/orders/${id}?saved=1`);
}

/** Home banners (app and website). Link: "cat:<category key>", "product:<SKU>" or a full https:// address. */
const cleanLink = (v: string) => (/^(cat|product):[\w-]+$|^https:\/\/\S+$/i.test(v) ? v : '');
export async function addBanner(fd: FormData) {
  await guard();
  let url = '';
  try { url = await saveUpload(fd.get('image') as File | null, 'settings', { maxBytes: 4_000_000, types: IMAGE_TYPES }); }
  catch { redirect('/admin/settings?e=banner#banners'); }
  await q('INSERT INTO banners (image_url, link, title, sort) VALUES ($1,$2,$3,(SELECT COALESCE(max(sort),0)+1 FROM banners))', [url, cleanLink(s(fd, 'link')), s(fd, 'title')]);
  revalidatePath('/'); redirect('/admin/settings?saved=1#banners');
}
export async function saveBanner(fd: FormData) {
  await guard();
  await q('UPDATE banners SET link=$1, title=$2, sort=$3, active=$4 WHERE id=$5', [cleanLink(s(fd, 'link')), s(fd, 'title'), parseInt(s(fd, 'sort')) || 0, fd.get('active') === 'on', +s(fd, 'id')]);
  revalidatePath('/'); redirect('/admin/settings?saved=1#banners');
}
export async function deleteBanner(fd: FormData) {
  await guard();
  await q('DELETE FROM banners WHERE id=$1', [+s(fd, 'id')]);
  revalidatePath('/'); redirect('/admin/settings?saved=1#banners');
}
