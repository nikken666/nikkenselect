// Who pays what. Three price levels (retail / workshop / parts shop) and membership tiers that take a further % off.
import 'server-only';
import { q, one } from './db';
import type { Customer } from './auth';

export type Level = 'retail' | 'workshop' | 'shop';
export type Tier = { id: number; name: string; mark: string; min_points: number; discount_pct: number };
export type Pricing = { level: Level; pct: number; tier: Tier | null; next: Tier | null; points: number; member: boolean };
export const RETAIL: Pricing = { level: 'retail', pct: 0, tier: null, next: null, points: 0, member: false };

export const KINDS = ['retail', 'workshop', 'shop'] as const;
export type Kind = (typeof KINDS)[number];
export const KIND_LABEL: Record<string, string> = { retail: 'Individual', workshop: 'Workshop', shop: 'Parts shop' };

export async function getTiers(): Promise<Tier[]> {
  const rows = await q<Tier>('SELECT id, name, mark, min_points, discount_pct FROM tiers ORDER BY min_points, sort, id');
  return rows.map(r => ({ ...r, discount_pct: Number(r.discount_pct) }));
}

export async function membershipRules() {
  const rows = await q<{ key: string; value: string }>(`SELECT key, value FROM settings WHERE key IN ('tier_kinds','points_per_rm','points_months')`);
  const s = Object.fromEntries(rows.map(r => [r.key, r.value]));
  return {
    kinds: (s.tier_kinds ?? 'workshop,shop').split(',').map(x => x.trim()).filter(Boolean),
    perRm: Math.max(0, parseFloat(s.points_per_rm ?? '1') || 0),
    months: Math.max(0, parseInt(s.points_months ?? '0') || 0),
  };
}

/** Points = RM spent on goods in completed orders (× points per RM), within the counting window, plus manual adjustments. */
export async function pointsFor(customerId: number, rules?: Awaited<ReturnType<typeof membershipRules>>) {
  const r = rules || (await membershipRules());
  const row = await one<{ sen: number; adj: number }>(`SELECT COALESCE((SELECT sum(subtotal) FROM orders WHERE customer_id=$1 AND status='completed'
      ${r.months ? `AND created_at > now() - ($2::int * interval '1 month')` : ''}), 0)::int AS sen,
      (SELECT points_adjust FROM customers WHERE id=$1) AS adj`, r.months ? [customerId, r.months] : [customerId]);
  return Math.max(0, Math.floor(((row?.sen || 0) / 100) * r.perRm) + (row?.adj || 0));
}

/** Workshops and parts shops get their price level only after staff approve them. Individuals are always retail. */
export function levelFor(c: Customer | null | undefined): Level {
  if (!c || c.status !== 'approved') return 'retail';
  return c.kind === 'shop' ? 'shop' : c.kind === 'workshop' || c.kind === 'trade' ? 'workshop' : 'retail';
}

export async function pricingFor(c: Customer | null | undefined): Promise<Pricing> {
  if (!c || c.status === 'deleted') return RETAIL;
  const level = levelFor(c);
  const rules = await membershipRules();
  const kind = c.kind === 'trade' ? 'workshop' : c.kind;
  const eligible = rules.kinds.includes(kind) && (kind === 'retail' ? c.status === 'active' : c.status === 'approved');
  if (!eligible) return { ...RETAIL, level };
  const [tiers, points] = await Promise.all([getTiers(), pointsFor(c.id, rules)]);
  const tier = [...tiers].reverse().find(t => points >= t.min_points) || null;
  const next = tiers.find(t => t.min_points > points) || null;
  return { level, pct: tier?.discount_pct || 0, tier, next, points, member: true };
}

/** Price for one piece at this customer's level, before the tier discount. */
export function basePrice(p: { retail_price: number; trade_price: number; shop_price: number }, level: Level) {
  if (level === 'shop') return p.shop_price || p.trade_price || p.retail_price;
  if (level === 'workshop') return p.trade_price || p.retail_price;
  return p.retail_price;
}
export const applyPct = (sen: number, pct: number) => (pct > 0 ? Math.round(sen * (100 - pct) / 100) : sen);
