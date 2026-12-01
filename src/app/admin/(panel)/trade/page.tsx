import { q } from '@/lib/db';
import { rm } from '@/lib/shop';
import { getTiers, membershipRules, KIND_LABEL } from '@/lib/pricing';
import { setCustomer, adjustPoints } from '../../actions';

const TABS = [['workshop', 'Workshops 车行'], ['shop', 'Parts shops 门市店'], ['retail', 'Individuals 个人']] as const;

export default async function Customers({ searchParams }: { searchParams: { k?: string; saved?: string } }) {
  const k = TABS.some(([v]) => v === searchParams.k) ? searchParams.k! : 'workshop';
  const rules = await membershipRules();
  const tiers = await getTiers();
  const rows = await q<any>(`SELECT c.*, (SELECT count(*)::int FROM orders o WHERE o.customer_id=c.id) AS orders,
      COALESCE((SELECT sum(subtotal) FROM orders o WHERE o.customer_id=c.id AND o.status='completed' ${rules.months ? `AND o.created_at > now() - (${rules.months} * interval '1 month')` : ''}), 0)::int AS spent
    FROM customers c WHERE c.status <> 'deleted' AND (c.kind = $1 OR ($1 = 'workshop' AND c.kind = 'trade'))
    ORDER BY CASE status WHEN 'pending' THEN 0 ELSE 1 END, created_at DESC`, [k]);
  const [n] = await q<any>(`SELECT count(*) FILTER (WHERE kind IN ('workshop','trade','shop') AND status='pending')::int AS pending,
    count(*) FILTER (WHERE kind IN ('workshop','trade') AND status='approved')::int AS workshops, count(*) FILTER (WHERE kind='shop' AND status='approved')::int AS shops,
    count(*) FILTER (WHERE kind='retail' AND status<>'deleted')::int AS retail FROM customers`);
  const collects = rules.kinds.includes(k);
  const tierOf = (pts: number) => [...tiers].reverse().find(t => pts >= t.min_points);
  const act = (id: number, status: string, label: string, ghost = false) => <form action={setCustomer}><input type="hidden" name="id" value={id} /><input type="hidden" name="status" value={status} /><button className={'btn sm' + (ghost ? ' ghost' : '')}>{label}</button></form>;
  return (<>
    <h1>Customers 客户</h1>
    <div className="kpis">
      <div className="kpi"><b>{n.pending}</b><span>Waiting for approval</span></div>
      <div className="kpi"><b>{n.workshops}</b><span>Approved workshops</span></div>
      <div className="kpi"><b>{n.shops}</b><span>Approved parts shops</span></div>
      <div className="kpi"><b>{n.retail}</b><span>Individual accounts</span></div>
    </div>
    <div className="chips">{TABS.map(([v, l]) => <a key={v} href={`/admin/trade?k=${v}`} style={{ textDecoration: 'none' }}><button type="button" aria-pressed={k === v}>{l}</button></a>)}</div>
    <p className="muted" style={{ margin: 0 }}>{k === 'retail' ? 'Individuals sign up in the app and pay retail prices.' : `${KIND_LABEL[k]}s apply in the app; approve them to give them the ${k === 'shop' ? 'parts shop' : 'workshop'} price.`}
      {' '}{collects ? 'They collect membership points.' : 'They do not collect membership points (change this under Membership).'}</p>
    {searchParams.saved && <p className="paid" style={{ margin: 0 }}>Saved.</p>}
    <div className="tbl"><table><thead><tr><th>Account</th><th>SSM no.</th><th>Contact</th><th>State</th><th className="num">Orders</th>
      {collects ? <><th className="num">Points</th><th>Tier</th><th>Adjust points</th></> : null}<th>Status</th><th></th></tr></thead><tbody>
      {rows.map(c => {
        const pts = Math.max(0, Math.floor(c.spent / 100 * rules.perRm) + c.points_adjust), t = tierOf(pts);
        return (<tr key={c.id}><td><b>{c.kind === 'retail' ? c.contact_name : c.company}</b>{c.address ? <><br /><span className="muted">{c.address}</span></> : null}
          <br /><span className="muted">Joined {new Date(c.created_at).toLocaleDateString('en-MY')}</span></td>
          <td>{c.ssm_no}</td><td>{c.contact_name}<br /><span className="muted">{c.phone}{c.email && ` · ${c.email}`}</span></td><td>{c.state}</td>
          <td className="num">{c.orders}<br /><span className="muted">{rm(c.spent)} completed</span></td>
          {collects ? <><td className="num"><b>{pts.toLocaleString('en-MY')}</b>{c.points_adjust ? <><br /><span className="muted">incl. {c.points_adjust > 0 ? '+' : ''}{c.points_adjust} manual</span></> : null}</td>
            <td>{t ? <span className="st">{t.mark ? `${t.mark} ` : ''}{t.name}{t.discount_pct ? ` −${t.discount_pct}%` : ''}</span> : ''}</td>
            <td><form key={`adj-${c.id}-${c.points_adjust}`} action={adjustPoints} className="row-actions" style={{ flexWrap: 'nowrap' }}><input type="hidden" name="id" value={c.id} /><input type="hidden" name="k" value={k} />
              <input type="text" name="points" inputMode="numeric" placeholder="+500 / −200" style={{ width: 100, padding: '7px 8px' }} aria-label="Points" />
              <input type="text" name="reason" placeholder="Reason" style={{ width: 110, padding: '7px 8px' }} aria-label="Reason" /><button className="btn ghost sm">Add</button></form></td></> : null}
          <td><span className={'st ' + (c.status === 'approved' || c.status === 'active' ? 'paid' : c.status === 'pending' ? 'pending' : '')}>{c.status}</span></td>
          <td>{c.kind !== 'retail' ? <div className="row-actions">{c.status !== 'approved' && act(c.id, 'approved', 'Approve')}{c.status !== 'rejected' && act(c.id, 'rejected', c.status === 'approved' ? 'Suspend' : 'Reject', true)}</div> : null}</td></tr>);
      })}
      {!rows.length && <tr><td colSpan={10} className="muted" style={{ padding: 24, textAlign: 'center' }}>No accounts here yet. Customers sign up in the app (Me → Sign up).</td></tr>}
    </tbody></table></div>
  </>);
}
