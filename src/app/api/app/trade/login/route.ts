// Log in from the app (individual and workshop accounts use the same phone + password login).
import bcrypt from 'bcryptjs';
import { one } from '@/lib/db';
import { tradeToken } from '@/lib/auth';
import { json, preflight } from '@/lib/api';

export const OPTIONS = preflight;
const norm = (p: string) => String(p || '').replace(/[^\d+]/g, '');

export async function POST(req: Request) {
  const b = await req.json().catch(() => ({}));
  const c = await one<{ id: number; password_hash: string; company: string; contact_name: string; kind: string; status: string }>(
    'SELECT id, password_hash, company, contact_name, kind, status FROM customers WHERE phone=$1', [norm(b.phone)]);
  if (!c || c.status === 'deleted' || !(await bcrypt.compare(String(b.password || ''), c.password_hash))) return json({ error: 'login' }, 401);
  return json({ token: await tradeToken(c.id), kind: c.kind === 'trade' ? 'workshop' : c.kind, company: c.company, name: c.contact_name, status: c.status });
}
