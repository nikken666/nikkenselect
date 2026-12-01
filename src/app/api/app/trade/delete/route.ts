// In-app account deletion (required by the App Store for apps that create accounts).
// Personal details are removed; past orders stay for accounting but are no longer linked to a login.
import { q } from '@/lib/db';
import { tradeFromRequest } from '@/lib/auth';
import { json, preflight } from '@/lib/api';

export const OPTIONS = preflight;

export async function POST(req: Request) {
  const c = await tradeFromRequest(req);
  if (!c) return json({ error: 'login' }, 401);
  await q(`UPDATE customers SET company='(deleted)', ssm_no='', contact_name='(deleted)', phone=$1, email='', address='', state='', password_hash='!', status='deleted', note='Deleted by the customer in the app' WHERE id=$2`,
    [`deleted-${c.id}-${Date.now()}`, c.id]);
  return json({ ok: true });
}
