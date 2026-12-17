// Excel import template for staff: empty, or with the current products (?current=1) to edit and upload again.
import { isAdmin } from '@/lib/auth';
import { productWorkbook } from '@/lib/catalog-xlsx';

export const dynamic = 'force-dynamic';

export async function GET(req: Request) {
  if (!(await isAdmin())) return new Response('Sign in to the admin first', { status: 401 });
  const current = new URL(req.url).searchParams.get('current') === '1';
  const buf = await productWorkbook(current);
  const name = current ? `nikken-select-products-${new Date().toISOString().slice(0, 10)}.xlsx` : 'nikken-select-product-template.xlsx';
  return new Response(buf, { headers: {
    'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    'Content-Disposition': `attachment; filename="${name}"`, 'Cache-Control': 'private, no-store' } });
}
