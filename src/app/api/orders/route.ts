import { json as NextJson, preflight } from '@/lib/api';
const NextResponse = { json: (b: unknown, init?: { status?: number }) => NextJson(b, init?.status ?? 200) };
import { createOrder, getOrder, OrderError } from '@/lib/shop';
import { tradeCustomer, tradeFromRequest } from '@/lib/auth';
import { pricingFor } from '@/lib/pricing';
import { notifyNewOrder } from '@/lib/notify';
import { createCheckout } from '@/lib/stripe';
import { q } from '@/lib/db';

export const OPTIONS = preflight;

export async function POST(req: Request) {
  let body: any;
  try { body = await req.json(); } catch { return NextResponse.json({ error: 'bad_json' }, { status: 400 }); }
  const c = (await tradeFromRequest(req)) || (await tradeCustomer());
  try {
    const signedIn = c && c.status !== 'deleted' ? c : null;
    const o = await createOrder(body, { customerId: signedIn?.id ?? null, pricing: await pricingFor(signedIn) });
    const pushToken = typeof body.pushToken === 'string' ? body.pushToken.slice(0, 200) : '';
    if (pushToken || body.source === 'app') await q('UPDATE orders SET push_token=$1, source=$2 WHERE id=$3', [pushToken, body.source === 'app' ? 'app' : 'web', o.id]);
    const full = await getOrder('id', o.id);
    let payUrl: string | undefined;
    if (body.payment === 'online') {
      const base = process.env.PUBLIC_URL || new URL(req.url).origin;
      try {
        const cs = await createCheckout({ no: o.no, token: o.token, email: full.email, total: o.total, lang: full.lang }, base);
        await q('UPDATE orders SET gateway_ref=$1 WHERE id=$2', [cs.id, o.id]);
        payUrl = cs.url;
      } catch (e) {
        console.error(e);
        await q(`UPDATE orders SET status='cancelled', staff_note='Online payment could not start' WHERE id=$1`, [o.id]);
        return NextResponse.json({ error: 'gateway' }, { status: 502 });
      }
    }
    await notifyNewOrder(full);
    return NextResponse.json({ no: o.no, token: o.token, total: o.total, payUrl });
  } catch (e) {
    if (e instanceof OrderError) return NextResponse.json({ error: e.message }, { status: 400 });
    console.error(e);
    return NextResponse.json({ error: 'server' }, { status: 500 });
  }
}
