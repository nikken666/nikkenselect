// Sign up from the app. kind 'retail' (individual): active at once, retail prices.
// kind 'workshop' or 'shop' (parts shop): waits for staff approval, then sees its own price level.
import bcrypt from 'bcryptjs';
import { q, one } from '@/lib/db';
import { tradeToken } from '@/lib/auth';
import { json, preflight } from '@/lib/api';
import { STATES } from '@/lib/shop';

export const OPTIONS = preflight;
const norm = (p: string) => String(p || '').replace(/[^\d+]/g, '');

export async function POST(req: Request) {
  const b = await req.json().catch(() => ({}));
  const g = (k: string) => String(b[k] ?? '').trim().slice(0, 200);
  const kind = b.kind === 'retail' ? 'retail' : b.kind === 'shop' ? 'shop' : 'workshop';
  const business = kind !== 'retail';
  const phone = norm(b.phone), pw = String(b.password || '');
  if (!g('contact_name') || phone.length < 8 || pw.length < 6 || (business && !g('company'))) return json({ error: 'fields' }, 400);
  if (await one('SELECT id FROM customers WHERE phone=$1', [phone])) return json({ error: 'exists' }, 409);
  const state = STATES.includes(g('state')) ? g('state') : '';
  const status = kind === 'retail' ? 'active' : 'pending';
  const [c] = await q<{ id: number }>(`INSERT INTO customers (kind, company, ssm_no, contact_name, phone, email, address, state, password_hash, status) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10) RETURNING id`,
    [kind, business ? g('company') : '', business ? g('ssm_no') : '', g('contact_name'), phone, g('email'), g('address'), state, await bcrypt.hash(pw, 10), status]);
  return json({ token: await tradeToken(c.id), kind, company: business ? g('company') : '', name: g('contact_name'), status });
}
