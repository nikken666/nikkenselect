// Everything the app needs to show the shop, priced for the signed-in account (trade prices only when approved).
import { shopData, STATES } from '@/lib/shop';
import { tradeFromRequest } from '@/lib/auth';
import { json, preflight, baseUrl, absolute } from '@/lib/api';
import { getSettings } from '@/lib/shop';

export const dynamic = 'force-dynamic';
export const OPTIONS = preflight;

export async function GET(req: Request) {
  const c = await tradeFromRequest(req);
  const trade = c?.status === 'approved';
  const [d, s] = await Promise.all([shopData(trade), getSettings()]);
  const base = baseUrl(req);
  return json({
    ...d, trade, states: STATES, bankDetails: s.bank_details || '',
    products: d.products.map(p => ({ ...p, image_url: absolute(base, p.image_url) })),
    account: c ? { company: c.company, status: c.status, name: c.contact_name, phone: c.phone, email: c.email, address: c.address, state: c.state } : null,
  });
}
