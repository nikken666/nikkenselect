// Signed-cookie sessions for staff (admin) and trade customers (workshops / dealers).
import 'server-only';
import { cookies } from 'next/headers';
import { SignJWT, jwtVerify } from 'jose';
import { one } from './db';

const secret = () => new TextEncoder().encode(process.env.SESSION_SECRET || 'dev-only-secret-change-me-in-production');
type Sess = { role: 'admin' | 'trade'; id?: number };
/** A customer account: kind 'retail' (individual, retail prices) or 'trade' (workshop / dealer, trade prices once approved). */
export type Customer = { id: number; kind: string; company: string; contact_name: string; phone: string; status: string; email: string; address: string; state: string };
/** Only approved workshop / dealer accounts see trade prices. */
export const getsTradePrice = (c: Customer | null | undefined) => !!c && c.kind === 'trade' && c.status === 'approved';
export const accountJson = (c: Customer) => ({ kind: c.kind === 'retail' ? 'retail' : 'trade', company: c.company, status: c.status, name: c.contact_name, phone: c.phone, email: c.email, address: c.address, state: c.state });

async function sign(s: Sess, days: number) {
  return new SignJWT(s as any).setProtectedHeader({ alg: 'HS256' }).setIssuedAt().setExpirationTime(`${days}d`).sign(secret());
}
async function read(name: string): Promise<Sess | null> {
  const v = cookies().get(name)?.value;
  if (!v) return null;
  try { return (await jwtVerify(v, secret())).payload as any; } catch { return null; }
}
const opts = (days: number) => ({ httpOnly: true, sameSite: 'lax' as const, secure: process.env.NODE_ENV === 'production', path: '/', maxAge: days * 86400 });

export async function startAdmin() { cookies().set('ns_admin', await sign({ role: 'admin' }, 7), opts(7)); }
export async function isAdmin() { return (await read('ns_admin'))?.role === 'admin'; }
export function endAdmin() { cookies().delete('ns_admin'); }

/** Bearer token for the mobile app (same signing key as the cookie sessions). */
export async function tradeToken(id: number) { return sign({ role: 'trade', id }, 180); }
/** Trade customer from an `Authorization: Bearer …` header (mobile app). */
export async function tradeFromRequest(req: Request) {
  const h = req.headers.get('authorization') || '';
  const tok = h.startsWith('Bearer ') ? h.slice(7) : '';
  if (!tok) return null;
  try {
    const s = (await jwtVerify(tok, secret())).payload as any as Sess;
    if (s.role !== 'trade' || !s.id) return null;
    return one<Customer>(
      'SELECT id, kind, company, contact_name, phone, status, email, address, state FROM customers WHERE id=$1', [s.id]);
  } catch { return null; }
}

export async function startTrade(id: number) { cookies().set('ns_trade', await sign({ role: 'trade', id }, 60), opts(60)); }
export function endTrade() { cookies().delete('ns_trade'); }
/** The signed-in trade customer, only when NIKKEN has approved the account. */
export async function tradeCustomer() {
  const s = await read('ns_trade');
  if (s?.role !== 'trade' || !s.id) return null;
  return one<Customer>(
    'SELECT id, kind, company, contact_name, phone, status, email, address, state FROM customers WHERE id=$1', [s.id]);
}
export function adminPasswordOk(p: string) {
  const want = process.env.ADMIN_PASSWORD || (process.env.NODE_ENV === 'production' ? '' : 'admin');
  return !!want && p === want;
}
