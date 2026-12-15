import { notFound } from 'next/navigation';
import { getOrder, rm, SIDE_EN, PAY_EN, ORDER_STATUS } from '@/lib/shop';
import { updateOrder, markPaid } from '../../../actions';

const msgFor = (o: any) => {
  const st: Record<string, string> = {
    confirmed: `Hi ${o.name}, your Nikken Select order ${o.no} (${rm(o.total)}) is confirmed. Thank you!`,
    ready: `Hi ${o.name}, your Nikken Select order ${o.no} is ready for pickup at ${o.pickup_name || 'our branch'}.`,
    shipped: `Hi ${o.name}, your Nikken Select order ${o.no} has been shipped.`,
  };
  return st[o.status] || `Hi ${o.name}, this is Nikken Select about your order ${o.no}.`;
};

export default async function OrderDetail({ params, searchParams }: { params: { id: string }; searchParams: { saved?: string } }) {
  const o = await getOrder('id', +params.id);
  if (!o) notFound();
  const phone = o.phone.replace(/\D/g, '').replace(/^0/, '60');
  return (<>
    <a className="link" href="/admin">← Orders</a>
    <a className="btn sm" style={{ alignSelf: 'flex-start', textDecoration: 'none' }} href={`/api/orders/${o.no}/invoice`} target="_blank" rel="noopener">Invoice PDF ↗</a>
    <h1>{o.no}</h1>
    {searchParams.saved && <p className="paid" style={{ margin: 0 }}>Saved.</p>}
    <div className="form2">
      <div className="panelbox"><b>Customer</b><span>{o.name}{o.is_trade && <> · <span className="st">{o.price_level === 'shop' ? 'parts shop' : 'workshop'}: {o.company}</span></>}</span><span>{o.phone}{o.email && ` · ${o.email}`}</span>
        <a className="btn sm" style={{ textDecoration: 'none', textAlign: 'center' }} href={`https://wa.me/${phone}?text=${encodeURIComponent(msgFor(o))}`} target="_blank" rel="noopener">WhatsApp customer</a></div>
      <div className="panelbox"><b>{o.fulfilment === 'pickup' ? 'Pickup' : 'Delivery'}</b>
        <span>{o.fulfilment === 'pickup' ? `${o.pickup_name} · ${o.pickup_address}` : `${o.address}, ${o.state}`}</span>
        <span className="muted">Payment: {PAY_EN[o.payment]}{o.gateway_ref && ` · Stripe ${o.gateway_ref}`}</span>
        <span className="muted">Price level: {o.price_level === 'shop' ? 'Parts shop' : o.price_level === 'workshop' ? 'Workshop' : 'Retail'}{o.tier_name ? ` · Tier ${o.tier_name}` : ''}</span>
        {o.customer_note && <span>Customer note: {o.customer_note}</span>}
        <span className="muted">Placed {new Date(o.created_at).toLocaleString('en-MY', { timeZone: 'Asia/Kuala_Lumpur' })}</span></div>
    </div>
    <div className="tbl"><table><thead><tr><th>Part no.</th><th>Item</th><th>Side</th><th className="num">Qty</th><th className="num">Unit</th><th className="num">Total</th></tr></thead><tbody>
      {o.items.map((i: any) => <tr key={i.id}><td>{i.sku}</td><td>{i.name}</td><td>{SIDE_EN[i.side]}</td><td className="num">{i.qty}</td><td className="num">{rm(i.unit_price)}</td><td className="num">{rm(i.line_total)}</td></tr>)}
      <tr><td colSpan={5} className="num muted">Subtotal</td><td className="num">{rm(o.subtotal)}</td></tr>
      <tr><td colSpan={5} className="num muted">Delivery</td><td className="num">{rm(o.shipping)}</td></tr>
      {o.discount > 0 && <tr><td colSpan={5} className="num muted">Member discount {o.tier_name} (already in the prices above)</td><td className="num">−{rm(o.discount)}</td></tr>}
      {o.fee > 0 && <tr><td colSpan={5} className="num muted">Online payment fee (paid by customer)</td><td className="num">{rm(o.fee)}</td></tr>}
      <tr><td colSpan={5} className="num"><b>Total</b></td><td className="num"><b>{rm(o.total)}</b></td></tr>
    </tbody></table></div>
    {o.payment === 'whatsapp' || o.receipt_url ? <div className="panelbox"><b>Payment receipt 转账收据</b>
      {o.receipt_url ? <>
        {/\.(pdf|heic|heif)($|\?)/i.test(o.receipt_url) ? <a className="link" href={o.receipt_url} target="_blank" rel="noopener">Open the receipt ({o.receipt_url.split('.').pop()?.toUpperCase()}) ↗</a>
          : <a href={o.receipt_url} target="_blank" rel="noopener"><img src={o.receipt_url} alt="Payment receipt" style={{ maxWidth: 320, maxHeight: 420, objectFit: 'contain', borderRadius: 10, border: '1px solid var(--line)', background: '#fff' }} /></a>}
        <span className="muted">Uploaded {new Date(o.receipt_at).toLocaleString('en-MY', { timeZone: 'Asia/Kuala_Lumpur' })} · Check that {rm(o.total)} with reference {o.no} reached the bank account.</span>
      </> : <span className="muted">The customer has not uploaded a receipt yet.</span>}
      {o.pay_status !== 'paid' ? <form action={markPaid}><input type="hidden" name="id" value={o.id} /><button className="btn sm">Mark as paid ✓</button></form> : <span className="paid">Paid ✓</span>}
    </div> : null}
    {/* keyed so the form shows the saved values again after "Mark as paid" (otherwise Save would undo it) */}
    <form key={`${o.status}-${o.pay_status}-${o.updated_at}`} action={updateOrder} className="panelbox"><b>Update order</b><input type="hidden" name="id" value={o.id} />
      <div className="form2">
        <div><label className="lab" htmlFor="status">Status</label><select id="status" name="status" defaultValue={o.status}>{ORDER_STATUS.map(s => <option key={s}>{s}</option>)}</select></div>
        <div><label className="lab" htmlFor="pay">Payment</label><select id="pay" name="pay_status" defaultValue={o.pay_status}><option value="unpaid">unpaid</option><option value="paid">paid</option></select></div>
      </div>
      <div><label className="lab" htmlFor="sn">Staff note (customers do not see this)</label><textarea id="sn" name="staff_note" defaultValue={o.staff_note} /></div>
      <button className="btn sm">Save</button></form>
  </>);
}
