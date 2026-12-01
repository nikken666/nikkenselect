// Stripe Checkout (cards, FPX online banking, GrabPay) for Malaysian ringgit.
// Active when STRIPE_SECRET_KEY and STRIPE_WEBHOOK_SECRET are set. Use test keys (sk_test_…) to try it first.
import 'server-only';
import { createHmac, timingSafeEqual } from 'crypto';

const API = 'https://api.stripe.com/v1';
const auth = () => ({ Authorization: `Bearer ${process.env.STRIPE_SECRET_KEY}` });

export function stripeEnabled() { return !!(process.env.STRIPE_SECRET_KEY && process.env.STRIPE_WEBHOOK_SECRET); }

export async function createCheckout(o: { no: string; token: string; email: string; total: number; lang: string }, baseUrl: string) {
  const methods = (process.env.STRIPE_METHODS || 'card,fpx,grabpay').split(',').map(s => s.trim()).filter(Boolean);
  const f = new URLSearchParams({
    mode: 'payment', client_reference_id: o.no,
    success_url: `${baseUrl}/order/${o.no}?t=${o.token}&paid=1`, cancel_url: `${baseUrl}/order/${o.no}?t=${o.token}`,
    'line_items[0][quantity]': '1', 'line_items[0][price_data][currency]': 'myr', 'line_items[0][price_data][unit_amount]': String(o.total),
    'line_items[0][price_data][product_data][name]': `Nikken Select order ${o.no}`,
    'metadata[order_no]': o.no, 'payment_intent_data[metadata][order_no]': o.no,
    locale: o.lang === 'zh' ? 'zh' : o.lang === 'ms' ? 'ms' : 'en',
    expires_at: String(Math.floor(Date.now() / 1000) + 3600),
  });
  methods.forEach((m, i) => f.set(`payment_method_types[${i}]`, m));
  if (o.email) f.set('customer_email', o.email);
  const r = await fetch(`${API}/checkout/sessions`, { method: 'POST', headers: auth(), body: f });
  if (!r.ok) throw new Error(`Stripe ${r.status}: ${await r.text()}`);
  return (await r.json()) as { id: string; url: string };
}

/** Asks Stripe directly whether a Checkout Session has been paid (used when the customer comes back). */
export async function isPaid(sessionId: string) {
  const r = await fetch(`${API}/checkout/sessions/${encodeURIComponent(sessionId)}`, { headers: auth() });
  if (!r.ok) return false;
  return (await r.json()).payment_status === 'paid';
}

/** Verifies the Stripe-Signature header of a webhook (5-minute tolerance). */
export function verifyWebhook(payload: string, header: string) {
  const parts = Object.fromEntries(header.split(',').map(kv => kv.split('=') as [string, string]).filter(x => x.length === 2));
  const sigs = header.split(',').filter(kv => kv.startsWith('v1=')).map(kv => kv.slice(3));
  const t = parts.t;
  if (!t || !sigs.length || Math.abs(Date.now() / 1000 - Number(t)) > 300) return false;
  const want = Buffer.from(createHmac('sha256', process.env.STRIPE_WEBHOOK_SECRET || '').update(`${t}.${payload}`).digest('hex'));
  return sigs.some(s => { const b = Buffer.from(s); return b.length === want.length && timingSafeEqual(b, want); });
}
