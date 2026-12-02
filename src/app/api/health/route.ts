// Setup check: which services are connected (no secrets are shown). Open /api/health after changing settings in Vercel.
import { getDb } from '@/lib/db';
import { stripeEnabled } from '@/lib/stripe';

export const dynamic = 'force-dynamic';

export async function GET() {
  const url = process.env.DATABASE_URL || process.env.POSTGRES_URL;
  let database = 'connected', detail = '';
  if (!url && process.env.VERCEL) { database = 'not_set'; detail = 'Vercel → Storage → connect a Neon Postgres database, then redeploy'; }
  else {
    try { await (await getDb()).query('SELECT 1'); }
    catch (e: any) { database = 'error'; detail = String(e?.code || e?.name || 'error'); }
  }
  const storage = !!process.env.BLOB_READ_WRITE_TOKEN;
  return Response.json({
    ok: database === 'connected',
    database, ...(detail ? { detail } : {}),
    storage: storage ? 'connected' : process.env.VERCEL ? 'not_set (Vercel → Storage → connect a Blob store: photos, QR and receipts)' : 'local folder',
    stripe: stripeEnabled() ? 'connected' : 'not_set (online payment hidden until STRIPE_SECRET_KEY and STRIPE_WEBHOOK_SECRET are set)',
    admin_password: process.env.ADMIN_PASSWORD ? 'set' : 'not_set',
    session_secret: process.env.SESSION_SECRET ? 'set' : 'not_set',
    public_url: process.env.PUBLIC_URL ? 'set' : 'not_set',
  }, { headers: { 'Cache-Control': 'no-store' } });
}
