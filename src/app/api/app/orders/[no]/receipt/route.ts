// The customer uploads the bank transfer / DuitNow receipt for an order (needs the order's secret token ?t=).
// The app sends JSON { image: <base64 JPEG> }; the website sends a multipart form with a "file" field.
import { q } from '@/lib/db';
import { getOrder } from '@/lib/shop';
import { json, preflight, baseUrl, absolute } from '@/lib/api';
import { saveBytes, saveUpload, UploadError, RECEIPT_TYPES } from '@/lib/uploads';
import { notifyReceipt } from '@/lib/notify';

export const OPTIONS = preflight;
const OPTS = { maxBytes: 8_000_000, types: RECEIPT_TYPES };

export async function POST(req: Request, { params }: { params: { no: string } }) {
  const t = new URL(req.url).searchParams.get('t') || '';
  const o = await getOrder('no', params.no);
  if (!o || !t || o.token !== t) return json({ error: 'not_found' }, 404);
  if (o.pay_status === 'paid' || o.status === 'cancelled') return json({ error: 'closed' }, 409);
  try {
    let url: string;
    if ((req.headers.get('content-type') || '').includes('application/json')) {
      const j = await req.json().catch(() => null);
      const b64 = typeof j?.image === 'string' ? j.image.replace(/^data:[^,]*,/, '') : '';
      url = await saveBytes(Buffer.from(b64, 'base64'), 'receipts', OPTS);
    } else {
      const fd = await req.formData().catch(() => null);
      url = await saveUpload(fd?.get('file') as File | null, 'receipts', OPTS);
    }
    await q('UPDATE orders SET receipt_url=$1, receipt_at=now(), updated_at=now() WHERE id=$2', [url, o.id]);
    await notifyReceipt({ ...o, receipt_url: url });
    return json({ receipt_url: absolute(baseUrl(req), url) });
  } catch (e) {
    if (e instanceof UploadError) return json({ error: e.message }, 400);
    console.error(e);
    return json({ error: 'server' }, 500);
  }
}
