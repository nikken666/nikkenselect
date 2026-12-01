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
  const phone = norm(b.phone), pw = String(b.password || '');
  if (!g('company') || !g('contact_name') || phone.length < 8 || pw.length < 6) return json({ error: 'fields' }, 400);
  if (await one('SELECT id FROM customers WHERE phone=$1', [phone])) return json({ error: 'exists' }, 409);
  const state = STATES.includes(g('state')) ? g('state') : '';
  const [c] = await q<{ id: number }>(`INSERT INTO customers (company, ssm_no, contact_name, phone, email, address, state, password_hash) VALUES ($1,$2,$3,$4,$5,$6,$7,$8) RETURNING id`,
    [g('company'), g('ssm_no'), g('contact_name'), phone, g('email'), g('address'), state, await bcrypt.hash(pw, 10)]);
  return json({ token: await tradeToken(c.id), company: g('company'), status: 'pending' });
}
