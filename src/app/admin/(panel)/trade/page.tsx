import { q } from '@/lib/db';
import { setCustomer } from '../../actions';

const TABS = [['trade', 'Workshops / dealers 车行'], ['retail', 'Individuals 个人'], ['all', 'All 全部']] as const;

export default async function Customers({ searchParams }: { searchParams: { k?: string } }) {
  const k = TABS.some(([v]) => v === searchParams.k) ? searchParams.k! : 'trade';
  const rows = await q<any>(`SELECT c.*, (SELECT count(*)::int FROM orders o WHERE o.customer_id=c.id) AS orders FROM customers c
    WHERE c.status <> 'deleted' ${k === 'all' ? '' : 'AND c.kind = $1'} ORDER BY CASE status WHEN 'pending' THEN 0 ELSE 1 END, created_at DESC`, k === 'all' ? [] : [k]);
  const [n] = await q<any>(`SELECT count(*) FILTER (WHERE kind='trade' AND status='pending')::int AS pending, count(*) FILTER (WHERE kind='retail' AND status<>'deleted')::int AS retail,
    count(*) FILTER (WHERE kind='trade' AND status='approved')::int AS approved FROM customers`);
  const act = (id: number, status: string, label: string, ghost = false) => <form action={setCustomer}><input type="hidden" name="id" value={id} /><input type="hidden" name="status" value={status} /><button className={'btn sm' + (ghost ? ' ghost' : '')}>{label}</button></form>;
  return (<>
    <h1>Customers 客户</h1>
    <div className="kpis">
      <div className="kpi"><b>{n.pending}</b><span>Workshops waiting for approval</span></div>
      <div className="kpi"><b>{n.approved}</b><span>Approved workshops (trade prices)</span></div>
      <div className="kpi"><b>{n.retail}</b><span>Individual accounts (retail prices)</span></div>
    </div>
    <div className="chips">{TABS.map(([v, l]) => <a key={v} href={`/admin/trade?k=${v}`} style={{ textDecoration: 'none' }}><button type="button" aria-pressed={k === v}>{l}</button></a>)}</div>
    <p className="muted" style={{ margin: 0 }}>Individuals sign up in the app and always pay retail prices. Workshops and dealers apply; approve them to show trade prices when they are logged in.</p>
    <div className="tbl"><table><thead><tr><th>Account</th><th>Type</th><th>SSM no.</th><th>Contact</th><th>State</th><th>Joined</th><th className="num">Orders</th><th>Status</th><th></th></tr></thead><tbody>
      {rows.map(c => <tr key={c.id}><td><b>{c.kind === 'trade' ? c.company : c.contact_name}</b>{c.address ? <><br /><span className="muted">{c.address}</span></> : null}</td>
        <td><span className="st">{c.kind === 'trade' ? 'Workshop' : 'Individual'}</span></td><td>{c.ssm_no}</td>
        <td>{c.contact_name}<br /><span className="muted">{c.phone}{c.email && ` · ${c.email}`}</span></td><td>{c.state}</td>
        <td>{new Date(c.created_at).toLocaleDateString('en-MY')}</td><td className="num">{c.orders}</td>
        <td><span className={'st ' + (c.status === 'approved' || c.status === 'active' ? 'paid' : c.status === 'pending' ? 'pending' : '')}>{c.status}</span></td>
        <td>{c.kind === 'trade' ? <div className="row-actions">{c.status !== 'approved' && act(c.id, 'approved', 'Approve')}{c.status !== 'rejected' && act(c.id, 'rejected', c.status === 'approved' ? 'Suspend' : 'Reject', true)}</div> : null}</td></tr>)}
      {!rows.length && <tr><td colSpan={9} className="muted" style={{ padding: 24, textAlign: 'center' }}>No accounts here yet. Customers sign up in the app (Me → Sign up).</td></tr>}
    </tbody></table></div>
  </>);
}
