// Invoice PDF for one order: the customer with the order's secret link (?t=), or staff signed in to the admin.
import { getOrder, getSettings } from '@/lib/shop';
import { isAdmin } from '@/lib/auth';
import { invoicePdf } from '@/lib/invoice';
import { baseUrl } from '@/lib/api';

export const dynamic = 'force-dynamic';

export async function GET(req: Request, { params }: { params: { no: string } }) {
  const t = new URL(req.url).searchParams.get('t') || '';
  const o = await getOrder('no', params.no);
  if (!o || !((t && o.token === t) || (await isAdmin()))) return new Response('Not found', { status: 404 });
  const s = await getSettings();
  const pdf = await invoicePdf(o, {
    name: s.company_name || 'NIKKEN Marketing Sdn Bhd', reg: s.company_reg || '', sst: s.company_sst || '',
    address: s.company_address || '', phone: s.company_phone || s.whatsapp || '', email: s.company_email || '', bank: s.bank_details || '',
  }, baseUrl(req));
  const dl = new URL(req.url).searchParams.get('download') === '1';
  return new Response(Buffer.from(pdf), {
    headers: { 'Content-Type': 'application/pdf', 'Content-Disposition': `${dl ? 'attachment' : 'inline'}; filename="Invoice-${o.no}.pdf"`, 'Cache-Control': 'private, no-store' },
  });
}
