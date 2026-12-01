// One order with its items, for the app's order screen. Requires the order's secret token (?t=).
import { getOrder, getSettings, orderMessage } from '@/lib/shop';
import { isPaid, stripeEnabled } from '@/lib/stripe';
import { q } from '@/lib/db';
import { json, preflight, baseUrl, absolute } from '@/lib/api';
import { mapLinks } from '@/lib/maps';

export const dynamic = 'force-dynamic';
export const OPTIONS = preflight;

export async function GET(req: Request, { params }: { params: { no: string } }) {
  const t = new URL(req.url).searchParams.get('t') || '';
  const o = await getOrder('no', params.no);
  if (!o || !t || o.token !== t) return json({ error: 'not_found' }, 404);
  if (o.payment === 'online' && o.pay_status !== 'paid' && o.gateway_ref && stripeEnabled() && await isPaid(o.gateway_ref)) {
    await q(`UPDATE orders SET pay_status='paid', status=CASE WHEN status='new' THEN 'confirmed' ELSE status END, updated_at=now() WHERE id=$1`, [o.id]);
    o.pay_status = 'paid'; if (o.status === 'new') o.status = 'confirmed';
  }
  const s = await getSettings();
  return json({
    no: o.no, status: o.status, pay_status: o.pay_status, payment: o.payment, fulfilment: o.fulfilment, created_at: o.created_at,
    subtotal: o.subtotal, shipping: o.shipping, fee: o.fee, total: o.total, discount: o.discount, tier_name: o.tier_name, price_level: o.price_level, address: o.address, state: o.state,
    pickup: o.pickup_name ? { name: o.pickup_name, address: o.pickup_address, hours: o.pickup_hours, ...mapLinks({ name: o.pickup_name, address: o.pickup_address, lat: o.pickup_lat, lng: o.pickup_lng }) } : null,
    receipt_url: o.receipt_url ? absolute(baseUrl(req), o.receipt_url) : '', receipt_at: o.receipt_at,
    duitnow: o.payment === 'whatsapp' && s.duitnow_qr ? { qr: absolute(baseUrl(req), s.duitnow_qr), name: s.duitnow_name || '' } : null,
    items: o.items.map((i: any) => ({ sku: i.sku, name: i.name, side: i.side, qty: i.qty, unit_price: i.unit_price, line_total: i.line_total, product_id: i.product_id })),
    message: orderMessage(o), whatsapp: s.whatsapp || '', bankDetails: o.payment === 'whatsapp' ? s.bank_details || '' : '',
  });
}
