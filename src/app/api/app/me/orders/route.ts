// Orders placed while signed in, so a customer sees them on any phone.
import { q } from '@/lib/db';
import { tradeFromRequest } from '@/lib/auth';
import { json, preflight } from '@/lib/api';

export const dynamic = 'force-dynamic';
export const OPTIONS = preflight;

export async function GET(req: Request) {
  const c = await tradeFromRequest(req);
  if (!c || c.status === 'deleted') return json({ error: 'login' }, 401);
  const rows = await q<any>(`SELECT no, token, status, pay_status, payment, fulfilment, total, created_at,
      (SELECT sum(qty)::int FROM order_items i WHERE i.order_id = o.id) AS items,
      (SELECT COALESCE(json_agg(json_build_object('product_id', i.product_id, 'side', i.side, 'qty', i.qty, 'name', i.name) ORDER BY i.id), '[]'::json) FROM order_items i WHERE i.order_id = o.id) AS lines FROM orders o WHERE customer_id=$1 ORDER BY created_at DESC LIMIT 100`, [c.id]);
  return json({ orders: rows });
}
