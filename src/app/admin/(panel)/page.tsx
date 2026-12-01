import { q } from '@/lib/db';
import { rm, PAY_EN } from '@/lib/shop';

const ST = ['all', 'new', 'confirmed', 'ready', 'shipped', 'completed', 'cancelled'];

export default async function Orders({ searchParams }: { searchParams: { s?: string; q?: string } }) {
  const st = ST.includes(searchParams.s || '') ? searchParams.s! : 'all';
  const term = (searchParams.q || '').trim();
  const where: string[] = [], args: unknown[] = [];
  if (st !== 'all') { args.push(st); where.push(`status=$${args.length}`); }
  if (term) { args.push(`%${term}%`); where.push(`(no ILIKE $${args.length} OR name ILIKE $${args.length} OR phone ILIKE $${args.length})`); }
  const orders = await q<any>(`SELECT id, no, name, phone, fulfilment, payment, status, pay_status, total, is_trade, created_at, receipt_url FROM orders ${where.length ? 'WHERE ' + where.join(' AND ') : ''} ORDER BY created_at DESC LIMIT 200`, args);
  const [k] = await q<any>(`SELECT count(*) FILTER (WHERE status='new')::int AS new, count(*) FILTER (WHERE created_at > now() - interval '1 day')::int AS today,
    COALESCE(sum(total) FILTER (WHERE created_at > date_trunc('month', now()) AND status <> 'cancelled'),0)::int AS month,
    count(*) FILTER (WHERE pay_status='unpaid' AND status NOT IN ('cancelled','completed'))::int AS unpaid,
    count(*) FILTER (WHERE pay_status='unpaid' AND receipt_url <> '' AND status <> 'cancelled')::int AS receipts FROM orders`);
  return (<>
    <h1>Orders 订单</h1>
    <div className="kpis">
      <div className="kpi"><b>{k.new}</b><span>New, not handled yet</span></div>
      <div className="kpi"><b>{k.today}</b><span>Orders in the last 24 h</span></div>
      <div className="kpi"><b>{rm(k.month)}</b><span>Sales this month</span></div>
      <div className="kpi"><b>{k.unpaid}</b><span>Open orders not paid</span></div>
      <div className="kpi" style={k.receipts ? { borderColor: 'var(--red)' } : undefined}><b>{k.receipts}</b><span>Receipts to check</span></div>
    </div>
    <form className="row-actions">
      <div className="chips">{ST.map(s => <a key={s} href={`/admin?s=${s}`} style={{ textDecoration: 'none' }}><button type="button" aria-pressed={s === st}>{s}</button></a>)}</div>
      <input type="search" name="q" defaultValue={term} placeholder="Search order no., name, phone" style={{ maxWidth: 300 }} />
      <input type="hidden" name="s" value={st} /><button className="btn sm">Search</button>
    </form>
    <div className="tbl"><table><thead><tr><th>Order</th><th>Date</th><th>Customer</th><th>Get</th><th>Payment</th><th>Status</th><th style={{ textAlign: 'right' }}>Total</th></tr></thead><tbody>
      {orders.map(o => <tr key={o.id}>
        <td><a className="link" href={`/admin/orders/${o.id}`}>{o.no}</a></td>
        <td>{new Date(o.created_at).toLocaleString('en-MY', { timeZone: 'Asia/Kuala_Lumpur', dateStyle: 'short', timeStyle: 'short' })}</td>
        <td>{o.name}{o.is_trade && <span className="st" style={{ marginLeft: 6 }}>trade</span>}<br /><span className="muted">{o.phone}</span></td>
        <td>{o.fulfilment === 'pickup' ? 'Pickup' : 'Delivery'}</td>
        <td>{PAY_EN[o.payment]}<br /><span className={'st ' + (o.pay_status === 'paid' ? 'paid' : 'pending')}>{o.pay_status}</span>{o.receipt_url && o.pay_status !== 'paid' ? <> <span className="st new">receipt to check</span></> : null}</td>
        <td><span className={'st ' + (o.status === 'new' ? 'new' : '')}>{o.status}</span></td>
        <td className="num"><b>{rm(o.total)}</b></td></tr>)}
      {!orders.length && <tr><td colSpan={7} className="muted" style={{ padding: 24, textAlign: 'center' }}>No orders yet. New orders appear here as soon as customers place them.</td></tr>}
    </tbody></table></div>
  </>);
}
