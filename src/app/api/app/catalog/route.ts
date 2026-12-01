// Everything the app needs to show the shop, priced for the signed-in account: its price level less its membership tier discount.
import { shopData, STATES, getSettings } from '@/lib/shop';
import { tradeFromRequest, accountJson } from '@/lib/auth';
import { pricingFor, getTiers, membershipRules } from '@/lib/pricing';
import { json, preflight, baseUrl, absolute } from '@/lib/api';

export const dynamic = 'force-dynamic';
export const OPTIONS = preflight;

export async function GET(req: Request) {
  const c = await tradeFromRequest(req);
  const pr = await pricingFor(c);
  const [d, s, tiers, rules] = await Promise.all([shopData(pr), getSettings(), getTiers(), membershipRules()]);
  const base = baseUrl(req);
  return json({
    ...d, trade: pr.level !== 'retail', level: pr.level, states: STATES, bankDetails: s.bank_details || '',
    products: d.products.map(p => ({ ...p, image_url: absolute(base, p.image_url) })),
    account: c && c.status !== 'deleted' ? accountJson(c) : null,
    membership: { member: pr.member, points: pr.points, tier: pr.tier, next: pr.next, pct: pr.pct, tiers, kinds: rules.kinds, perRm: rules.perRm, months: rules.months },
  });
}
