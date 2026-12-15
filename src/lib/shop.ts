// Catalogue, settings and order logic shared by the shop and the admin.
import 'server-only';
import { randomBytes } from 'crypto';
import { q, one } from './db';
import { stripeEnabled } from './stripe';
import { applyPct, basePrice, Pricing, RETAIL } from './pricing';
import { VEHICLE_ORDER_SQL } from '@/lib/vehicles-my';

export const STATES = ['Johor', 'Kedah', 'Kelantan', 'Kuala Lumpur', 'Labuan', 'Melaka', 'Negeri Sembilan', 'Pahang', 'Penang', 'Perak', 'Perlis', 'Putrajaya', 'Sabah', 'Sarawak', 'Selangor', 'Terengganu'];
export const EAST = ['Sabah', 'Sarawak', 'Labuan'];
export const ORDER_STATUS = ['new', 'confirmed', 'ready', 'shipped', 'completed', 'cancelled'] as const;
export const PAYMENTS = ['online', 'whatsapp', 'pickup', 'cod'] as const;

export async function getSettings(): Promise<Record<string, string>> {
  const rows = await q<{ key: string; value: string }>('SELECT key, value FROM settings');
  return Object.fromEntries(rows.map(r => [r.key, r.value]));
}

export type Product = {
  id: number; sku: string; brand: string; category: string; line: string; name_en: string; name_zh: string; name_ms: string;
  features_en: string; features_zh: string; features_ms: string; image_url: string; price: number; base_price: number; retail_price: number;
  sided: boolean; stock: number; warranty: string; vehicles: number[];
  /** original-equipment part numbers this part replaces */
  oem: string[];
};

/** OEM numbers as typed by staff (one per line, or separated by commas / semicolons), cleaned and de-duplicated. */
export const splitOem = (v: string) => [...new Set(v.split(/[\n,;]+/).map(x => x.trim().toUpperCase()).filter(Boolean))];

/** Active products with the price this customer pays: their level's price, less their membership tier discount. */
export async function catalogue(pr: Pricing = RETAIL): Promise<Product[]> {
  const rows = await q<any>(`SELECT p.*, b.name AS brand, c.key AS category,
      COALESCE((SELECT json_agg(f.vehicle_id) FROM fitments f WHERE f.product_id = p.id), '[]') AS vehicles
    FROM products p LEFT JOIN brands b ON b.id = p.brand_id LEFT JOIN categories c ON c.id = p.category_id
    WHERE p.active ORDER BY p.sort, p.id`);
  return rows.map(r => ({
    id: r.id, sku: r.sku, brand: r.brand || '', category: r.category || '', line: r.line, name_en: r.name_en, name_zh: r.name_zh || r.name_en,
    name_ms: r.name_ms || r.name_en, features_en: r.features_en, features_zh: r.features_zh || r.features_en, features_ms: r.features_ms || r.features_en,
    image_url: r.image_url, price: applyPct(basePrice(r, pr.level), pr.pct), base_price: basePrice(r, pr.level), retail_price: r.retail_price,
    sided: r.sided, stock: r.stock, warranty: r.warranty, vehicles: typeof r.vehicles === 'string' ? JSON.parse(r.vehicles) : r.vehicles,
    oem: splitOem(r.oem || ''),
  }));
}

export async function shopData(pr: Pricing = RETAIL) {
  const [products, vehicles, brands, categories, pickups, settings, banners] = await Promise.all([
    catalogue(pr),
    q<{ id: number; make: string; model: string; years: string; gen: string; engine: string; cc: number; trans: string }>(`SELECT id, make, model, years, gen, engine, cc, trans FROM vehicles ORDER BY ${VEHICLE_ORDER_SQL}`),
    q<{ name: string }>('SELECT name FROM brands WHERE active ORDER BY sort, name'),
    q<{ key: string; name_en: string; name_zh: string; name_ms: string }>('SELECT key, name_en, name_zh, name_ms FROM categories ORDER BY sort'),
    q<{ id: number; name: string; address: string; hours: string; lat: number | null; lng: number | null }>('SELECT id, name, address, hours, lat, lng FROM pickup_points WHERE active ORDER BY sort, id'),
    getSettings(),
    q<{ id: number; image_url: string; link: string; title: string }>('SELECT id, image_url, link, title FROM banners WHERE active ORDER BY sort, id'),
  ]);
  const usedCats = new Set(products.map(p => p.category));
  return {
    products, vehicles, brands: brands.map(b => b.name).filter(b => products.some(p => p.brand === b)),
    categories: categories.filter(c => usedCats.has(c.key)), pickups, banners,
    shipping: { peninsular: +settings.ship_peninsular || 0, east: +settings.ship_east || 0, freeOver: +settings.free_ship_over || 0 },
    whatsapp: settings.whatsapp || '', notice: settings.notice || '', onlinePayment: stripeEnabled(),
    onlineFee: { pct: +settings.online_fee_pct || 0, fixed: +settings.online_fee_fixed || 0 },
  };
}


export type OrderInput = {
  items: { id: number; side: string; qty: number }[]; name: string; phone: string; email?: string;
  fulfilment: 'pickup' | 'deliver'; pickupId?: number; address?: string; state?: string; payment: string; note?: string; lang?: string;
};

export function shippingFor(fulfilment: string, state: string | undefined, subtotal: number, s: { peninsular: number; east: number; freeOver: number }) {
  if (fulfilment !== 'deliver') return 0;
  if (s.freeOver > 0 && subtotal >= s.freeOver) return 0;
  return EAST.includes(state || '') ? s.east : s.peninsular;
}

/** Payment gateway charge passed on to the customer; pickup and bank transfer have no fee. */
export function onlineFee(payment: string, amount: number, f: { pct: number; fixed: number }) {
  return payment === 'online' ? Math.round(amount * f.pct / 100) + f.fixed : 0;
}

export class OrderError extends Error { }

/** Prices are always recomputed here from the database; the browser's numbers are never trusted. */
export async function createOrder(input: OrderInput, who: { customerId: number | null; pricing: Pricing }) {
  const pr = who.pricing, trade = pr.level !== 'retail';
  const customer = who.customerId ? { id: who.customerId } : null;
  const name = (input.name || '').trim().slice(0, 120), phone = (input.phone || '').trim().slice(0, 40);
  if (!name || !phone) throw new OrderError('missing_contact');
  if (!['pickup', 'deliver'].includes(input.fulfilment)) throw new OrderError('bad_fulfilment');
  if (!(PAYMENTS as readonly string[]).includes(input.payment)) throw new OrderError('bad_payment');
  if (input.payment === 'online' && !stripeEnabled()) throw new OrderError('online_unavailable');
  if (input.payment === 'pickup' && input.fulfilment !== 'pickup') throw new OrderError('bad_payment');
  if (input.payment === 'cod' && input.fulfilment !== 'deliver') throw new OrderError('bad_payment');
  if (input.fulfilment === 'deliver' && (!input.address?.trim() || !input.state)) throw new OrderError('missing_address');
  if (!Array.isArray(input.items) || !input.items.length || input.items.length > 50) throw new OrderError('empty_cart');
  let pickupId: number | null = null;
  if (input.fulfilment === 'pickup') {
    const pp = await one<{ id: number }>('SELECT id FROM pickup_points WHERE id=$1 AND active', [input.pickupId]);
    if (!pp) throw new OrderError('bad_pickup');
    pickupId = pp.id;
  }
  const prods = await catalogue(pr);
  const lines = input.items.map(it => {
    const p = prods.find(x => x.id === Number(it.id));
    const qty = Math.floor(Number(it.qty));
    if (!p || !(qty >= 1 && qty <= 999)) throw new OrderError('bad_item');
    const side = p.sided ? (['L', 'R', 'LR'].includes(it.side) ? it.side : 'LR') : '';
    const unit = p.price * (side === 'LR' ? 2 : 1);
    return { p, side, qty, unit, total: unit * qty, saved: (p.base_price - p.price) * (side === 'LR' ? 2 : 1) * qty };
  });
  const subtotal = lines.reduce((a, l) => a + l.total, 0);
  const discount = lines.reduce((a, l) => a + l.saved, 0);
  const st = await getSettings();
  const shipping = shippingFor(input.fulfilment, input.state, subtotal, { peninsular: +st.ship_peninsular || 0, east: +st.ship_east || 0, freeOver: +st.free_ship_over || 0 });
  const ymd = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Kuala_Lumpur', year: '2-digit', month: '2-digit', day: '2-digit' }).formatToParts(new Date()).reduce((a, x) => ({ ...a, [x.type]: x.value }), {} as Record<string, string>);
  const ymdS = `${ymd.year}${ymd.month}${ymd.day}`;
  const no = `NS${ymdS}-${randomBytes(2).toString('hex').toUpperCase()}${String(Date.now() % 1000).padStart(3, '0')}`;
  const token = randomBytes(12).toString('hex');
  const fee = onlineFee(input.payment, subtotal + shipping, { pct: +st.online_fee_pct || 0, fixed: +st.online_fee_fixed || 0 });
  const [o] = await q<{ id: number }>(`INSERT INTO orders (no, token, customer_id, name, phone, email, fulfilment, pickup_point_id, address, state, payment, subtotal, shipping, total, is_trade, lang, customer_note, fee, price_level, tier_name, discount)
    VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19,$20,$21) RETURNING id`,
    [no, token, customer?.id ?? null, name, phone, (input.email || '').trim().slice(0, 120), input.fulfilment, pickupId,
      input.fulfilment === 'deliver' ? input.address!.trim().slice(0, 400) : '', input.fulfilment === 'deliver' ? input.state : '',
      input.payment, subtotal, shipping, subtotal + shipping + fee, trade, ['en', 'zh', 'ms'].includes(input.lang || '') ? input.lang : 'en', (input.note || '').trim().slice(0, 500), fee, pr.level, pr.pct > 0 && pr.tier ? `${pr.tier.name} ${pr.pct}%` : '', discount]);
  for (const l of lines) {
    await q('INSERT INTO order_items (order_id, product_id, sku, name, side, qty, unit_price, line_total) VALUES ($1,$2,$3,$4,$5,$6,$7,$8)',
      [o.id, l.p.id, l.p.sku, l.p.name_en, l.side, l.qty, l.unit, l.total]);
  }
  return { id: o.id, no, token, total: subtotal + shipping + fee };
}

export async function getOrder(where: 'id' | 'no', v: string | number) {
  const o = await one<any>(`SELECT o.*, pp.name AS pickup_name, pp.address AS pickup_address, pp.hours AS pickup_hours, pp.lat AS pickup_lat, pp.lng AS pickup_lng, c.company
    FROM orders o LEFT JOIN pickup_points pp ON pp.id = o.pickup_point_id LEFT JOIN customers c ON c.id = o.customer_id WHERE o.${where} = $1`, [v]);
  if (!o) return null;
  o.items = await q<any>('SELECT * FROM order_items WHERE order_id=$1 ORDER BY id', [o.id]);
  return o;
}

export const rm = (sen: number) => 'RM ' + (sen / 100).toLocaleString('en-MY', { minimumFractionDigits: sen % 100 ? 2 : 0, maximumFractionDigits: 2 });
export const SIDE_EN: Record<string, string> = { L: 'Left', R: 'Right', LR: 'Pair (L+R)', '': '' };
export const PAY_EN: Record<string, string> = { online: 'Online payment', whatsapp: 'Bank transfer', pickup: 'Pay at pickup', cod: 'Cash on delivery' };

export function orderMessage(o: any) {
  const lines = o.items.map((i: any) => `- ${i.name}${i.side ? ' (' + SIDE_EN[i.side] + ')' : ''} x${i.qty} = ${rm(i.line_total)}`).join('\n');
  return `Nikken Select order ${o.no}\n${lines}\nSubtotal: ${rm(o.subtotal)}${o.discount ? `\nMember discount (${o.tier_name}): -${rm(o.discount)} (included)` : ''}\nDelivery: ${rm(o.shipping)}${o.fee ? `\nOnline payment fee: ${rm(o.fee)}` : ''}\nTotal: ${rm(o.total)}\n` +
    (o.fulfilment === 'pickup' ? `Pickup: ${o.pickup_name}` : `Deliver to: ${o.address}, ${o.state}`) +
    `\nPayment: ${PAY_EN[o.payment]}\nName: ${o.name}\nPhone: ${o.phone}${o.is_trade ? `\nTrade account: ${o.company || ''}` : ''}`;
}
