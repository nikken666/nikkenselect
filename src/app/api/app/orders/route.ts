// Order status for the orders saved on the phone: ?o=NO.TOKEN,NO.TOKEN (the token proves the phone placed it).
import { q } from '@/lib/db';
import { json, preflight } from '@/lib/api';

export const dynamic = 'force-dynamic';
export const OPTIONS = preflight;

export async function GET(req: Request) {
  const pairs = (new URL(req.url).searchParams.get('o') || '').split(',').slice(0, 50).map(x => x.split('.')).filter(x => x.length === 2 && x[0] && x[1]);
  if (!pairs.length) return json({ orders: [] });
  const rows = await q<any>(`SELECT no, token, status, pay_status, payment, fulfilment, total, created_at,
      (SELECT sum(qty)::int FROM order_items i WHERE i.order_id = o.id) AS items FROM orders o WHERE no = ANY($1::text[]) ORDER BY created_at DESC`, [pairs.map(p => p[0])]);
  const ok = new Map(pairs.map(([n, t]) => [n, t]));
  return json({ orders: rows.filter(r => ok.get(r.no) === r.token).map(({ token, ...r }) => r) });
}
