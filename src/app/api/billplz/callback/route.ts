// Server-to-server notice from Billplz after a payment attempt.
import { verify } from '@/lib/billplz';
import { q } from '@/lib/db';

export async function POST(req: Request) {
  const form = await req.formData();
  const p: Record<string, string> = {};
  form.forEach((v, k) => { p[k] = String(v); });
  if (!verify(p, p.x_signature)) return new Response('bad signature', { status: 400 });
  if (p.paid === 'true') await q(`UPDATE orders SET pay_status='paid', status=CASE WHEN status='new' THEN 'confirmed' ELSE status END, updated_at=now() WHERE gateway_ref=$1`, [p.id]);
  return new Response('OK');
}
