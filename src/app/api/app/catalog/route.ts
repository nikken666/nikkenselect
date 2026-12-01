// Everything the app needs to show the shop, priced for the signed-in account (trade prices only when approved).
import { shopData, STATES } from '@/lib/shop';
import { tradeFromRequest, getsTradePrice, accountJson } from '@/lib/auth';
import { json, preflight, baseUrl, absolute } from '@/lib/api';
import { getSettings } from '@/lib/shop';

export const dynamic = 'force-dynamic';
export const OPTIONS = preflight;

export async function GET(req: Request) {
  const c = await tradeFromRequest(req);
  const trade = getsTradePrice(c);
  const [d, s] = await Promise.all([shopData(trade), getSettings()]);
  const base = baseUrl(req);
  return json({
    ...d, trade, states: STATES, bankDetails: s.bank_details || '',
    products: d.products.map(p => ({ ...p, image_url: absolute(base, p.image_url) })),
    account: c && c.status !== 'deleted' ? accountJson(c) : null,
  });
}
