import bcrypt from 'bcryptjs';
import { one } from '@/lib/db';
import { tradeToken } from '@/lib/auth';
import { json, preflight } from '@/lib/api';

export const OPTIONS = preflight;
const norm = (p: string) => String(p || '').replace(/[^\d+]/g, '');

export async function POST(req: Request) {
  const b = await req.json().catch(() => ({}));
  const c = await one<{ id: number; password_hash: string; company: string; status: string }>('SELECT id, password_hash, company, status FROM customers WHERE phone=$1', [norm(b.phone)]);
  if (!c || !(await bcrypt.compare(String(b.password || ''), c.password_hash))) return json({ error: 'login' }, 401);
  return json({ token: await tradeToken(c.id), company: c.company, status: c.status });
}
