import { q } from '@/lib/db';
import { getSettings } from '@/lib/shop';
import { stripeEnabled } from '@/lib/stripe';
import { saveSettings, savePickup, saveDuitNow, addBanner, saveBanner, deleteBanner } from '../../actions';
import { mapLinks } from '@/lib/maps';

export default async function Settings({ searchParams }: { searchParams: { saved?: string; e?: string } }) {
  const s = await getSettings();
  const pickups = await q<any>('SELECT * FROM pickup_points ORDER BY sort, id');
  const banners = await q<any>('SELECT * FROM banners ORDER BY sort, id');
  const cats = await q<any>('SELECT key, name_en FROM categories ORDER BY sort');
  const rmv = (k: string) => ((+s[k] || 0) / 100).toFixed(2);
  const env = [
    ['Online payment (Stripe)', stripeEnabled()], ['Order emails (Resend)', !!(process.env.RESEND_API_KEY && process.env.NOTIFY_EMAIL)],
    ['Order alerts (Telegram)', !!(process.env.TELEGRAM_BOT_TOKEN && process.env.TELEGRAM_CHAT_ID)], ['Photo & receipt storage (in the database, or Vercel Blob)', !!(process.env.BLOB_READ_WRITE_TOKEN || process.env.DATABASE_URL || process.env.POSTGRES_URL)],
    ['Database', !!(process.env.DATABASE_URL || process.env.POSTGRES_URL)],
  ] as const;
  const Pick = ({ p }: { p: any }) => <form action={savePickup} className="panelbox"><input type="hidden" name="id" value={p.id} />
    <div className="form2"><div><label className="lab">Name</label><input type="text" name="name" defaultValue={p.name} required /></div>
      <div><label className="lab">Opening hours</label><input type="text" name="hours" defaultValue={p.hours} /></div>
      <div><label className="lab">Map location — in Google Maps, long-press the shop and copy the numbers</label><input type="text" name="location" defaultValue={p.lat != null ? `${p.lat}, ${p.lng}` : ''} placeholder="3.1390, 101.6869" /></div></div>
    <div><label className="lab">Address</label><textarea name="address" defaultValue={p.address} /></div>
    <div className="row-actions"><label style={{ display: 'flex', gap: 6 }}><input type="checkbox" name="active" defaultChecked={p.active} /> Customers can choose it</label>
      {p.id !== 'new' ? <><a className="link" href={mapLinks(p).waze} target="_blank" rel="noopener">Test in Waze ↗</a><a className="link" href={mapLinks(p).google} target="_blank" rel="noopener">Test in Google Maps ↗</a></> : null}<button className="btn sm">{p.id === 'new' ? 'Add pickup point' : 'Save'}</button></div></form>;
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
      <b style={{ marginTop: 8 }}>Invoice details 发票资料</b>
      <div className="form2">
        <div><label className="lab" htmlFor="cn">Company name</label><input type="text" id="cn" name="company_name" defaultValue={s.company_name || 'NIKKEN Marketing Sdn Bhd'} /></div>
        <div><label className="lab" htmlFor="cr">Company no. (SSM)</label><input type="text" id="cr" name="company_reg" defaultValue={s.company_reg} placeholder="202301012345 (1234567-X)" /></div>
        <div><label className="lab" htmlFor="cs">SST no. (leave empty if not registered)</label><input type="text" id="cs" name="company_sst" defaultValue={s.company_sst} /></div>
        <div><label className="lab" htmlFor="cp">Phone on invoices</label><input type="tel" id="cp" name="company_phone" defaultValue={s.company_phone} /></div>
        <div><label className="lab" htmlFor="ce">Email on invoices</label><input type="email" id="ce" name="company_email" defaultValue={s.company_email} /></div>
      </div>
      <div><label className="lab" htmlFor="ca">Company address</label><textarea id="ca" name="company_address" defaultValue={s.company_address} /></div>
      <button className="btn sm" style={{ alignSelf: 'flex-start' }}>Save</button></form>
    <form key={`${s.duitnow_qr}|${s.duitnow_name}`} action={saveDuitNow} className="panelbox"><b>DuitNow QR (bank transfer)</b>
      <span className="note">Customers who choose bank transfer see this QR and your bank details on their order, then upload their receipt. Download the QR from your business banking app.</span>
      {searchParams.e === 'qr' ? <p className="err">The QR must be a PNG, JPG or WebP image under 3 MB.</p> : null}
      {s.duitnow_qr ? <img src={s.duitnow_qr} alt="DuitNow QR" style={{ width: 160, height: 160, objectFit: 'contain', background: '#fff', borderRadius: 12, border: '1px solid var(--line)' }} /> : <span className="muted">No QR uploaded yet.</span>}
      <div className="form2"><div><label className="lab" htmlFor="dq">QR image</label><input type="file" id="dq" name="qr" accept="image/png,image/jpeg,image/webp" /></div>
        <div><label className="lab" htmlFor="dn">Account name shown under the QR</label><input type="text" id="dn" name="duitnow_name" defaultValue={s.duitnow_name} placeholder="NIKKEN MARKETING SDN BHD" /></div></div>
      <div className="row-actions">{s.duitnow_qr ? <label style={{ display: 'flex', gap: 6 }}><input type="checkbox" name="remove" /> Remove the QR</label> : null}<button className="btn sm">Save QR</button></div></form>
    <h2 id="banners">Home banners 首页横幅</h2>
    <p className="note" style={{ margin: 0 }}>Shown at the top of the app and the website, in this order. Best size 1920 × 1080 (16:9), JPG or PNG under 4 MB. Link: <code>cat:{cats.map((c: any) => c.key).join(' / cat:')}</code>, <code>product:SKU</code> (for example product:NK-DS) or a full https:// address.</p>
    {searchParams.e === 'banner' ? <p className="err">The banner must be a PNG, JPG or WebP image under 4 MB.</p> : null}
    {banners.map((b: any) => <form key={[b.id, b.link, b.title, b.sort, b.active].join('|')} action={saveBanner} className="panelbox">
      <input type="hidden" name="id" value={b.id} />
      <img src={b.image_url} alt={b.title || 'Banner'} style={{ width: '100%', maxWidth: 480, aspectRatio: '16 / 9', objectFit: 'cover', borderRadius: 10, opacity: b.active ? 1 : 0.45 }} />
      <div className="form2">
        <div><label className="lab">Title (for staff and screen readers)</label><input type="text" name="title" defaultValue={b.title} /></div>
        <div><label className="lab">Link</label><input type="text" name="link" defaultValue={b.link} placeholder="cat:suspension" /></div>
        <div><label className="lab">Order</label><input type="text" inputMode="numeric" name="sort" defaultValue={b.sort} /></div>
      </div>
      <div className="row-actions"><label style={{ display: 'flex', gap: 6 }}><input type="checkbox" name="active" defaultChecked={b.active} /> Show</label>
        <button className="btn sm">Save</button>
        <button className="chipx" formAction={deleteBanner}>Delete</button></div>
    </form>)}
    <form action={addBanner} className="panelbox"><b>Add a banner</b>
      <div className="form2">
        <div><label className="lab" htmlFor="bi">Image</label><input type="file" id="bi" name="image" accept="image/png,image/jpeg,image/webp" required /></div>
        <div><label className="lab" htmlFor="bt">Title</label><input type="text" id="bt" name="title" placeholder="NIKKEN Drive Shaft" /></div>
        <div><label className="lab" htmlFor="bl">Link</label><input type="text" id="bl" name="link" placeholder="cat:drivetrain" /></div>
      </div>
      <button className="btn sm" style={{ alignSelf: 'flex-start' }}>Add banner</button></form>
    <h2>Pickup points 取货地点</h2>
    {searchParams.e === 'loc' ? <p className="err">Map location not saved: enter the two numbers from Google Maps, like 3.0238, 101.6176 (a short maps.app.goo.gl link has no location in it).</p> : null}
    {pickups.map(p => <Pick key={[p.id, p.name, p.address, p.hours, p.active, p.lat, p.lng].join('|')} p={p} />)}
    <Pick p={{ id: 'new', name: '', address: '', hours: '', active: true }} />
    <div className="panelbox"><b>Connections</b><span className="note">These are set as environment variables on the server (Netlify or Vercel, see README).</span>
      {env.map(([l, ok]) => <span key={l}>{ok ? '✅' : '⚪️'} {l}{ok ? '' : ' — not connected'}</span>)}</div>
  </>);
}
