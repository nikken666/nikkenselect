import { shopData, STATES } from '@/lib/shop';
import { tradeCustomer, getsTradePrice } from '@/lib/auth';
import Shop from './shop';

export const dynamic = 'force-dynamic';

export default async function Home() {
  const c = await tradeCustomer();
  const approved = getsTradePrice(c);
  const data = await shopData(approved);
  return <Shop data={data} states={STATES} account={c ? { company: c.company, status: c.status, name: c.contact_name, phone: c.phone, email: c.email, address: c.address, state: c.state } : null} trade={approved} />;
}
