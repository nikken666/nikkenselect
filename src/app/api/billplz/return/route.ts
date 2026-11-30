// The customer's browser comes back here from the Billplz payment page.
import { NextResponse } from 'next/server';
import { verify } from '@/lib/billplz';
import { q, one } from '@/lib/db';

export async function GET(req: Request) {
  const url = new URL(req.url);
  const p: Record<string, string> = {};
  url.searchParams.forEach((v, k) => { const m = k.match(/^billplz\[(.+)\]$/); if (m) p['billplz' + m[1]] = v; });
  const sig = p['billplzx_signature'] || '';
  const o = await one<{ no: string; token: string }>('SELECT no, token FROM orders WHERE gateway_ref=$1', [p['billplzid'] || '']);
  if (!o) return NextResponse.redirect(new URL('/', url));
  if (verify(p, sig) && p['billplzpaid'] === 'true')
    await q(`UPDATE orders SET pay_status='paid', status=CASE WHEN status='new' THEN 'confirmed' ELSE status END, updated_at=now() WHERE gateway_ref=$1`, [p['billplzid']]);
  return NextResponse.redirect(new URL(`/order/${o.no}?t=${o.token}`, process.env.PUBLIC_URL || url.origin));
}
