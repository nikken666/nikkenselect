import { shopData, STATES } from '@/lib/shop';
import { tradeCustomer } from '@/lib/auth';
import { pricingFor } from '@/lib/pricing';
import Shop from './shop';

export const dynamic = 'force-dynamic';

export default async function Home() {
  const c = await tradeCustomer();
  const pr = await pricingFor(c);
  const approved = pr.level !== 'retail';
  const data = await shopData(pr);
  return <Shop data={data} states={STATES} account={c ? { company: c.company, status: c.status, name: c.contact_name, phone: c.phone, email: c.email, address: c.address, state: c.state } : null} trade={approved} />;
}
