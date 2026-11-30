// Billplz (Malaysian payment gateway: FPX online banking, cards, e-wallets).
// Active only when BILLPLZ_API_KEY, BILLPLZ_COLLECTION_ID and BILLPLZ_X_SIGNATURE are set.
// Set BILLPLZ_SANDBOX=1 to use the Billplz sandbox while testing.
import 'server-only';
import { createHmac, timingSafeEqual } from 'crypto';

const host = () => (process.env.BILLPLZ_SANDBOX === '1' ? 'https://www.billplz-sandbox.com' : 'https://www.billplz.com');

export async function createBill(o: { no: string; name: string; phone: string; email: string; total: number; token: string }, baseUrl: string) {
  const body = new URLSearchParams({
    collection_id: process.env.BILLPLZ_COLLECTION_ID!, description: `Nikken Select order ${o.no}`, name: o.name.slice(0, 255),
    amount: String(o.total), reference_1_label: 'Order', reference_1: o.no,
    callback_url: `${baseUrl}/api/billplz/callback`, redirect_url: `${baseUrl}/api/billplz/return`,
  });
  if (o.email) body.set('email', o.email); else body.set('mobile', o.phone.replace(/[^\d+]/g, ''));
  const r = await fetch(`${host()}/api/v3/bills`, {
    method: 'POST', body, headers: { Authorization: 'Basic ' + Buffer.from(process.env.BILLPLZ_API_KEY + ':').toString('base64') },
  });
  if (!r.ok) throw new Error(`Billplz ${r.status}: ${await r.text()}`);
  return (await r.json()) as { id: string; url: string };
}

/** Verifies Billplz's X-Signature over the callback/redirect parameters. */
export function verify(params: Record<string, string>, signature: string) {
  const src = Object.keys(params).filter(k => k !== 'x_signature').sort().map(k => `${k}${params[k]}`).join('|');
  const want = createHmac('sha256', process.env.BILLPLZ_X_SIGNATURE || '').update(src).digest('hex');
  const a = Buffer.from(want), b = Buffer.from(signature || '');
  return a.length === b.length && timingSafeEqual(a, b);
}
