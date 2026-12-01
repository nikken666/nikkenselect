// Push notifications to the mobile app through Expo's push service.
import 'server-only';

const MSG: Record<string, Record<string, [string, string]>> = {
  confirmed: { en: ['Order confirmed', 'Your order {no} is confirmed. Thank you!'], zh: ['订单已确认', '你的订单 {no} 已确认，谢谢！'], ms: ['Pesanan disahkan', 'Pesanan {no} anda telah disahkan. Terima kasih!'] },
  ready: { en: ['Ready for pickup', 'Your order {no} is ready at {pickup}.'], zh: ['可以取货了', '你的订单 {no} 已在 {pickup} 备好。'], ms: ['Sedia untuk diambil', 'Pesanan {no} anda sedia di {pickup}.'] },
  shipped: { en: ['Order shipped', 'Your order {no} is on the way.'], zh: ['订单已发货', '你的订单 {no} 已发货。'], ms: ['Pesanan dihantar', 'Pesanan {no} anda dalam perjalanan.'] },
  paid: { en: ['Payment received', 'We received the payment for order {no}.'], zh: ['已收到付款', '订单 {no} 的付款已收到。'], ms: ['Bayaran diterima', 'Bayaran untuk pesanan {no} telah diterima.'] },
};

export async function pushOrderUpdate(o: { push_token: string; no: string; token: string; lang: string; pickup_name?: string }, kind: string) {
  if (!o.push_token || !MSG[kind] || !/^Expo(nent)?PushToken\[.+\]$/.test(o.push_token)) return;
  const [title, body] = MSG[kind][o.lang] || MSG[kind].en;
  try {
    const r = await fetch('https://exp.host/--/api/v2/push/send', {
      method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ to: o.push_token, title, body: body.replace('{no}', o.no).replace('{pickup}', o.pickup_name || 'NIKKEN'), sound: 'default', data: { no: o.no, t: o.token } }),
    });
    if (!r.ok) console.error('push failed', r.status, await r.text());
  } catch (e) { console.error('push failed', e); }
}
