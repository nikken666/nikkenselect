import { q } from '@/lib/db';
import { getSettings } from '@/lib/shop';
import { stripeEnabled } from '@/lib/stripe';
import { saveSettings, savePickup } from '../../actions';

export default async function Settings({ searchParams }: { searchParams: { saved?: string } }) {
  const s = await getSettings();
  const pickups = await q<any>('SELECT * FROM pickup_points ORDER BY sort, id');
  const rmv = (k: string) => ((+s[k] || 0) / 100).toFixed(2);
  const env = [
    ['Online payment (Stripe)', stripeEnabled()], ['Order emails (Resend)', !!(process.env.RESEND_API_KEY && process.env.NOTIFY_EMAIL)],
    ['Order alerts (Telegram)', !!(process.env.TELEGRAM_BOT_TOKEN && process.env.TELEGRAM_CHAT_ID)], ['Photo storage (Vercel Blob)', !!process.env.BLOB_READ_WRITE_TOKEN],
    ['Database', !!(process.env.DATABASE_URL || process.env.POSTGRES_URL)],
  ] as const;
  const Pick = ({ p }: { p: any }) => <form action={savePickup} className="panelbox"><input type="hidden" name="id" value={p.id} />
    <div className="form2"><div><label className="lab">Name</label><input type="text" name="name" defaultValue={p.name} required /></div>
      <div><label className="lab">Opening hours</label><input type="text" name="hours" defaultValue={p.hours} /></div></div>
    <div><label className="lab">Address</label><textarea name="address" defaultValue={p.address} /></div>
    <div className="row-actions"><label style={{ display: 'flex', gap: 6 }}><input type="checkbox" name="active" defaultChecked={p.active} /> Customers can choose it</label><button className="btn sm">{p.id === 'new' ? 'Add pickup point' : 'Save'}</button></div></form>;
  return (<>
    <h1>Settings 设置</h1>
    {searchParams.saved && <p className="paid" style={{ margin: 0 }}>Saved.</p>}
    <form action={saveSettings} className="panelbox"><b>Shop</b><div className="form2">
      <div><label className="lab" htmlFor="wa">WhatsApp number for orders</label><input type="tel" id="wa" name="whatsapp" defaultValue={s.whatsapp} placeholder="+60 12-345 6789" /></div>
      <div><label className="lab" htmlFor="sp">Delivery fee — Peninsular (RM)</label><input type="text" inputMode="decimal" id="sp" name="ship_peninsular" defaultValue={rmv('ship_peninsular')} /></div>
      <div><label className="lab" htmlFor="se">Delivery fee — Sabah, Sarawak, Labuan (RM)</label><input type="text" inputMode="decimal" id="se" name="ship_east" defaultValue={rmv('ship_east')} /></div>
      <div><label className="lab" htmlFor="ofp">Online payment fee — % of order (paid by customer)</label><input type="text" inputMode="decimal" id="ofp" name="online_fee_pct" defaultValue={s.online_fee_pct || '0'} /></div>
      <div><label className="lab" htmlFor="off">Online payment fee — fixed RM per order</label><input type="text" inputMode="decimal" id="off" name="online_fee_fixed" defaultValue={rmv('online_fee_fixed')} /></div>
      <div><label className="lab" htmlFor="fs">Free delivery from (RM, 0 = never)</label><input type="text" inputMode="decimal" id="fs" name="free_ship_over" defaultValue={rmv('free_ship_over')} /></div></div>
      <div><label className="lab" htmlFor="bd">Bank transfer details (shown to customers who pay by transfer)</label><textarea id="bd" name="bank_details" defaultValue={s.bank_details} /></div>
      <div><label className="lab" htmlFor="nt">Notice bar at the top of the shop (leave empty to hide)</label><input type="text" id="nt" name="notice" defaultValue={s.notice} /></div>
      <button className="btn sm" style={{ alignSelf: 'flex-start' }}>Save</button></form>
    <h2>Pickup points 取货地点</h2>
    {pickups.map(p => <Pick key={p.id} p={p} />)}
    <Pick p={{ id: 'new', name: '', address: '', hours: '', active: true }} />
    <div className="panelbox"><b>Connections</b><span className="note">These are set as environment variables in Vercel (see README).</span>
      {env.map(([l, ok]) => <span key={l}>{ok ? '✅' : '⚪️'} {l}{ok ? '' : ' — not connected'}</span>)}</div>
  </>);
}
