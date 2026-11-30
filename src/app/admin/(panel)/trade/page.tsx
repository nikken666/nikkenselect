import { q } from '@/lib/db';
import { setCustomer } from '../../actions';

export default async function TradeAccounts() {
  const rows = await q<any>(`SELECT c.*, (SELECT count(*)::int FROM orders o WHERE o.customer_id=c.id) AS orders FROM customers c ORDER BY CASE status WHEN 'pending' THEN 0 ELSE 1 END, created_at DESC`);
  const act = (id: number, status: string, label: string, ghost = false) => <form action={setCustomer}><input type="hidden" name="id" value={id} /><input type="hidden" name="status" value={status} /><button className={'btn sm' + (ghost ? ' ghost' : '')}>{label}</button></form>;
  return (<>
    <h1>Trade accounts 车行账户</h1>
    <p className="muted" style={{ margin: 0 }}>Workshops and dealers apply in the shop. Approve them to show trade prices when they are logged in.</p>
    <div className="tbl"><table><thead><tr><th>Company</th><th>SSM no.</th><th>Contact</th><th>State</th><th>Applied</th><th className="num">Orders</th><th>Status</th><th></th></tr></thead><tbody>
      {rows.map(c => <tr key={c.id}><td><b>{c.company}</b><br /><span className="muted">{c.address}</span></td><td>{c.ssm_no}</td><td>{c.contact_name}<br /><span className="muted">{c.phone}{c.email && ` · ${c.email}`}</span></td><td>{c.state}</td>
        <td>{new Date(c.created_at).toLocaleDateString('en-MY')}</td><td className="num">{c.orders}</td>
        <td><span className={'st ' + (c.status === 'approved' ? 'paid' : c.status === 'pending' ? 'pending' : '')}>{c.status}</span></td>
        <td><div className="row-actions">{c.status !== 'approved' && act(c.id, 'approved', 'Approve')}{c.status !== 'rejected' && act(c.id, 'rejected', c.status === 'approved' ? 'Suspend' : 'Reject', true)}</div></td></tr>)}
      {!rows.length && <tr><td colSpan={8} className="muted" style={{ padding: 24, textAlign: 'center' }}>No applications yet. Workshops apply from the Account tab in the shop.</td></tr>}
    </tbody></table></div>
  </>);
}
