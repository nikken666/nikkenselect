import { notFound } from 'next/navigation';
import { getOrder, getSettings, orderMessage, rm, SIDE_EN } from '@/lib/shop';
import Copy from './copy';
import ReceiptUpload from './receipt';
import { mapLinks } from '@/lib/maps';
import { isPaid, stripeEnabled } from '@/lib/stripe';
import { q } from '@/lib/db';

export const dynamic = 'force-dynamic';
const L = {
  en: { invoice: 'Invoice (PDF)', placed: 'Order placed', paid: 'Paid', unpaid: 'Not paid yet', checking: 'Checking payment', sendWa: 'Send on WhatsApp', copy: 'Copy order', pickup: 'Pick up at', deliver: 'Deliver to', status: 'Status', back: 'Back to shop',
    payFail: 'Online payment was not completed. Message us on WhatsApp and we will help you pay another way.',
    nextPickup: 'Pay at the counter when you collect. We will let you know when your order is ready.', nextCod: 'Pay the driver in cash when your parts arrive.',
    transfer: 'Pay by bank transfer', amount: 'Transfer {amt}', ref: 'Put {no} as the payment reference.',
    qrHint: 'Scan this DuitNow QR with your bank app and enter {amt}. On your phone? Screenshot it, then in your bank app tap Scan and choose the screenshot from your photos.',
    upload: 'Upload your receipt', uploadSub: 'A screenshot or PDF from your online banking, or a photo of the deposit slip.', received: 'Receipt received. We are checking your payment.',
    choose: 'Choose receipt', replace: 'Upload a different receipt', uploading: 'Uploading…', failed: 'Upload failed. Check your connection and try again.', tooBig: 'That file is too large. Try a screenshot instead.', badType: 'Please choose a photo, screenshot or PDF.' },
  zh: { invoice: '发票（PDF）', placed: '下单成功', paid: '已付款', unpaid: '未付款', checking: '核对付款中', sendWa: '用 WhatsApp 发送', copy: '复制订单', pickup: '取货地点', deliver: '送货地址', status: '状态', back: '返回商店',
    payFail: '网上付款还没完成。请在 WhatsApp 联系我们，我们帮你改用其他方式付款。',
    nextPickup: '取货时在柜台付款。订单备好后我们会通知你。', nextCod: '货到时以现金付给司机。',
    transfer: '银行转账付款', amount: '转账 {amt}', ref: '付款备注请填 {no}。',
    qrHint: '用银行 App 扫描这个 DuitNow QR 并输入 {amt}。用手机浏览？先截图，再在银行 App 的「扫描 / Scan」里从相册选择截图。',
    upload: '上传付款收据', uploadSub: '网银的截图或 PDF，或存款单的照片。', received: '已收到收据，我们正在核对付款。',
    choose: '选择收据', replace: '重新上传收据', uploading: '上传中…', failed: '上传失败，请检查网络后再试。', tooBig: '文件太大，请改用截图。', badType: '请选择照片、截图或 PDF。' },
  ms: { invoice: 'Invois (PDF)', placed: 'Pesanan dibuat', paid: 'Dibayar', unpaid: 'Belum dibayar', checking: 'Menyemak bayaran', sendWa: 'Hantar di WhatsApp', copy: 'Salin pesanan', pickup: 'Ambil di', deliver: 'Hantar ke', status: 'Status', back: 'Kembali ke kedai',
    payFail: 'Bayaran dalam talian belum selesai. Hubungi kami di WhatsApp dan kami bantu anda bayar cara lain.',
    nextPickup: 'Bayar di kaunter semasa ambil. Kami akan maklumkan apabila pesanan anda sedia.', nextCod: 'Bayar tunai kepada pemandu apabila barang sampai.',
    transfer: 'Bayar dengan pindahan bank', amount: 'Pindahkan {amt}', ref: 'Letakkan {no} sebagai rujukan bayaran.',
    qrHint: 'Imbas DuitNow QR ini dengan aplikasi bank anda dan masukkan {amt}. Guna telefon? Tangkap layar, kemudian dalam aplikasi bank tekan Imbas dan pilih tangkapan layar daripada galeri.',
    upload: 'Muat naik resit anda', uploadSub: 'Tangkapan layar atau PDF daripada perbankan dalam talian, atau gambar slip deposit.', received: 'Resit diterima. Kami sedang menyemak bayaran anda.',
    choose: 'Pilih resit', replace: 'Muat naik resit lain', uploading: 'Memuat naik…', failed: 'Muat naik gagal. Semak sambungan dan cuba lagi.', tooBig: 'Fail terlalu besar. Cuba tangkapan layar.', badType: 'Sila pilih gambar, tangkapan layar atau PDF.' },
};
const STATUS: Record<string, string> = { new: 'Received', confirmed: 'Confirmed', ready: 'Ready for pickup', shipped: 'Shipped', completed: 'Completed', cancelled: 'Cancelled' };

export default async function OrderPage({ params, searchParams }: { params: { no: string }; searchParams: { t?: string } }) {
  const o = await getOrder('no', params.no);
  if (!o || !searchParams.t || o.token !== searchParams.t) notFound();
  if (o.payment === 'online' && o.pay_status !== 'paid' && o.gateway_ref && stripeEnabled() && await isPaid(o.gateway_ref)) {
    await q(`UPDATE orders SET pay_status='paid', status=CASE WHEN status='new' THEN 'confirmed' ELSE status END, updated_at=now() WHERE id=$1`, [o.id]);
    o.pay_status = 'paid';
  }
  const s = await getSettings();
  const t = L[(o.lang as keyof typeof L) || 'en'] || L.en;
  const msg = orderMessage(o);
  const wa = (s.whatsapp || '').replace(/\D/g, '');
  const open = o.pay_status !== 'paid' && o.status !== 'cancelled';
  const amt = rm(o.total);
  const maps = o.pickup_name ? mapLinks({ name: o.pickup_name, address: o.pickup_address, lat: o.pickup_lat, lng: o.pickup_lng }) : null;
  return (<>
    <header><div className="wrap"><a href="/"><img src="/logo.svg" alt="Nikken Select 日研优选" style={{ height: 36, width: 'auto' }} /></a></div></header>
    <main style={{ paddingBottom: 40 }}><div className="wrap"><section className="section" style={{ alignItems: 'flex-start' }}>
      <div className="okmark">✓</div><h1>{t.placed}</h1>
      <p style={{ margin: 0 }}><b>{o.no}</b> · {t.status}: {STATUS[o.status]} · <span className={o.pay_status === 'paid' ? 'paid' : 'muted'}>{o.pay_status === 'paid' ? t.paid : o.receipt_url && open ? t.checking : t.unpaid}</span></p>
      {o.payment === 'online' && open && <p className="err">{t.payFail}</p>}
      {o.payment === 'whatsapp' && open && <div className="finder" style={{ width: '100%' }}>
        <b>{t.transfer}</b>
        <div><b style={{ fontSize: 18 }}>{t.amount.replace('{amt}', amt)}</b><br /><span className="muted">{t.ref.replace('{no}', o.no)}</span></div>
        {s.bank_details && <div className="msg">{s.bank_details}</div>}
        {s.duitnow_qr && <div className="qr"><img src={s.duitnow_qr} alt="DuitNow QR" width={200} height={200} />{s.duitnow_name && <b>{s.duitnow_name}</b>}<span className="note">{t.qrHint.replace('{amt}', amt)}</span></div>}
        <div><b>{t.upload}</b><br /><span className="note">{t.uploadSub}</span></div>
        {o.receipt_url && <p className="paid" style={{ margin: 0 }}>✓ {t.received}</p>}
        <ReceiptUpload no={o.no} token={searchParams.t!} has={!!o.receipt_url} l={t} />
      </div>}
      <div className="list" style={{ width: '100%' }}>{o.items.map((i: any) => <div className="li" key={i.id} style={{ gridTemplateColumns: '1fr auto' }}><div className="t"><b>{i.name}</b><span className="muted">{i.side ? SIDE_EN[i.side] + ' · ' : ''}{i.qty} × {rm(i.unit_price)}</span></div><b>{rm(i.line_total)}</b></div>)}</div>
      <div className="sum" style={{ width: '100%' }}><span className="muted">Subtotal</span><span>{rm(o.subtotal)}</span><span className="muted">Delivery</span><span>{rm(o.shipping)}</span>{o.fee > 0 && <><span className="muted">Online payment fee</span><span>{rm(o.fee)}</span></>}<span className="tot">Total</span><span className="tot">{rm(o.total)}</span></div>
      <p style={{ margin: 0 }}>{o.fulfilment === 'pickup' ? <>{t.pickup}: <b>{o.pickup_name}</b><br /><span className="muted">{o.pickup_address}{o.pickup_hours ? ` · ${o.pickup_hours}` : ''}</span>
        {maps && o.status !== 'completed' && o.status !== 'cancelled' && <span className="maps"><a href={maps.waze} target="_blank" rel="noopener">Waze ↗</a><a href={maps.google} target="_blank" rel="noopener">Google Maps ↗</a></span>}</> : <>{t.deliver}: {o.address}, {o.state}</>}</p>
      {open && (o.payment === 'pickup' || o.payment === 'cod') && <p className="muted" style={{ margin: 0 }}>{o.payment === 'pickup' ? t.nextPickup : t.nextCod}</p>}
      {wa && <a className="btn" style={{ textAlign: 'center', textDecoration: 'none' }} href={`https://wa.me/${wa}?text=${encodeURIComponent(msg)}`} target="_blank" rel="noopener">{t.sendWa}</a>}
      <Copy text={msg} label={t.copy} />
      <a className="btn ghost" style={{ textAlign: 'center', textDecoration: 'none' }} href={`/api/orders/${o.no}/invoice?t=${searchParams.t}`} target="_blank" rel="noopener">{t.invoice}</a>
      <a className="link" href="/">{t.back}</a>
    </section></div></main></>);
}
