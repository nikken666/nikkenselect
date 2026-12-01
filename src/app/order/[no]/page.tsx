import { notFound } from 'next/navigation';
import { getOrder, getSettings, orderMessage, rm, SIDE_EN } from '@/lib/shop';
import Copy from './copy';
import { isPaid, stripeEnabled } from '@/lib/stripe';
import { q } from '@/lib/db';

export const dynamic = 'force-dynamic';
const L = {
  en: { placed: 'Order placed', paid: 'Paid', unpaid: 'Not paid yet', next: 'Next: send this order to us on WhatsApp. We will confirm stock and payment.', sendWa: 'Send on WhatsApp', copy: 'Copy order', bank: 'Bank transfer details', pickup: 'Pick up at', deliver: 'Deliver to', status: 'Status', back: 'Back to shop', payFail: 'Online payment was not completed. You can still pay by bank transfer — send us the order on WhatsApp.' },
  zh: { placed: '下单成功', paid: '已付款', unpaid: '未付款', next: '下一步：把订单用 WhatsApp 发给我们，我们会确认库存和付款。', sendWa: '用 WhatsApp 发送', copy: '复制订单', bank: '银行转账资料', pickup: '取货地点', deliver: '送货地址', status: '状态', back: '返回商店', payFail: '网上付款未完成。你仍可用银行转账付款，请把订单用 WhatsApp 发给我们。' },
  ms: { placed: 'Pesanan dibuat', paid: 'Dibayar', unpaid: 'Belum dibayar', next: 'Seterusnya: hantar pesanan ini kepada kami di WhatsApp. Kami akan sahkan stok dan bayaran.', sendWa: 'Hantar di WhatsApp', copy: 'Salin pesanan', bank: 'Butiran pindahan bank', pickup: 'Ambil di', deliver: 'Hantar ke', status: 'Status', back: 'Kembali ke kedai', payFail: 'Bayaran dalam talian tidak selesai. Anda masih boleh bayar melalui pindahan bank — hantar pesanan kepada kami di WhatsApp.' },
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
  return (<>
    <header><div className="wrap"><a href="/"><img src="/logo.svg" alt="Nikken Select 日研优选" style={{ height: 36, width: 'auto' }} /></a></div></header>
    <main style={{ paddingBottom: 40 }}><div className="wrap"><section className="section" style={{ alignItems: 'flex-start' }}>
      <div className="okmark">✓</div><h1>{t.placed}</h1>
      <p style={{ margin: 0 }}><b>{o.no}</b> · {t.status}: {STATUS[o.status]} · <span className={o.pay_status === 'paid' ? 'paid' : 'muted'}>{o.pay_status === 'paid' ? t.paid : t.unpaid}</span></p>
      {o.payment === 'online' && o.pay_status !== 'paid' && <p className="err">{t.payFail}</p>}
      <div className="list" style={{ width: '100%' }}>{o.items.map((i: any) => <div className="li" key={i.id} style={{ gridTemplateColumns: '1fr auto' }}><div className="t"><b>{i.name}</b><span className="muted">{i.side ? SIDE_EN[i.side] + ' · ' : ''}{i.qty} × {rm(i.unit_price)}</span></div><b>{rm(i.line_total)}</b></div>)}</div>
      <div className="sum" style={{ width: '100%' }}><span className="muted">Subtotal</span><span>{rm(o.subtotal)}</span><span className="muted">Delivery</span><span>{rm(o.shipping)}</span>{o.fee > 0 && <><span className="muted">Online payment fee</span><span>{rm(o.fee)}</span></>}<span className="tot">Total</span><span className="tot">{rm(o.total)}</span></div>
      <p style={{ margin: 0 }}>{o.fulfilment === 'pickup' ? <>{t.pickup}: <b>{o.pickup_name}</b><br /><span className="muted">{o.pickup_address}{o.pickup_hours ? ` · ${o.pickup_hours}` : ''}</span></> : <>{t.deliver}: {o.address}, {o.state}</>}</p>
      {o.pay_status !== 'paid' && <p className="muted" style={{ margin: 0 }}>{t.next}</p>}
      {wa && <a className="btn" style={{ textAlign: 'center', textDecoration: 'none' }} href={`https://wa.me/${wa}?text=${encodeURIComponent(msg)}`} target="_blank" rel="noopener">{t.sendWa}</a>}
      <Copy text={msg} label={t.copy} />
      {o.payment === 'whatsapp' && o.pay_status !== 'paid' && s.bank_details && <div className="finder" style={{ width: '100%' }}><b>{t.bank}</b><div className="msg">{s.bank_details}{`\nReference: ${o.no}`}</div></div>}
      <a className="link" href="/">{t.back}</a>
    </section></div></main></>);
}
