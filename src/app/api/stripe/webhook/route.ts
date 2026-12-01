// Stripe tells us here when a Checkout Session has been paid.
import { verifyWebhook } from '@/lib/stripe';
import { q } from '@/lib/db';

export async function POST(req: Request) {
  const payload = await req.text();
  if (!verifyWebhook(payload, req.headers.get('stripe-signature') || '')) return new Response('bad signature', { status: 400 });
  const ev = JSON.parse(payload);
  if (['checkout.session.completed', 'checkout.session.async_payment_succeeded'].includes(ev.type) && ev.data?.object?.payment_status === 'paid') {
    await q(`UPDATE orders SET pay_status='paid', status=CASE WHEN status='new' THEN 'confirmed' ELSE status END, updated_at=now() WHERE gateway_ref=$1`, [ev.data.object.id]);
  }
  return new Response('ok');
}
