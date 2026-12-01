// New-order notifications. Email via Resend when RESEND_API_KEY and NOTIFY_EMAIL are set;
// a Telegram message when TELEGRAM_BOT_TOKEN and TELEGRAM_CHAT_ID are set. Failures never block the order.
import 'server-only';
import { orderMessage } from './shop';

export async function notifyNewOrder(o: any) {
  const text = orderMessage(o);
  const base = process.env.PUBLIC_URL || '';
  const link = base ? `\n\nOpen in admin: ${base}/admin/orders/${o.id}` : '';
  const jobs: Promise<unknown>[] = [];
  if (process.env.RESEND_API_KEY && process.env.NOTIFY_EMAIL) {
    jobs.push(fetch('https://api.resend.com/emails', {
      method: 'POST', headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ from: process.env.NOTIFY_FROM || 'Nikken Select <orders@resend.dev>', to: process.env.NOTIFY_EMAIL.split(','), subject: `New order ${o.no} · ${o.name}`, text: text + link }),
    }));
  }
  if (process.env.TELEGRAM_BOT_TOKEN && process.env.TELEGRAM_CHAT_ID) {
    jobs.push(fetch(`https://api.telegram.org/bot${process.env.TELEGRAM_BOT_TOKEN}/sendMessage`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ chat_id: process.env.TELEGRAM_CHAT_ID, text: `🛒 ${text}${link}` }),
    }));
  }
  const res = await Promise.allSettled(jobs);
  res.forEach(r => r.status === 'rejected' && console.error('notify failed', r.reason));
}

/** Tells staff that a customer uploaded a payment receipt, so they can check the bank account and mark the order paid. */
export async function notifyReceipt(o: any) {
  const base = process.env.PUBLIC_URL || '';
  const text = `Payment receipt uploaded for order ${o.no} (${o.name}, RM ${(o.total / 100).toFixed(2)}).${base ? `\nCheck it: ${base}/admin/orders/${o.id}` : ''}`;
  const jobs: Promise<unknown>[] = [];
  if (process.env.RESEND_API_KEY && process.env.NOTIFY_EMAIL) {
    jobs.push(fetch('https://api.resend.com/emails', {
      method: 'POST', headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ from: process.env.NOTIFY_FROM || 'Nikken Select <orders@resend.dev>', to: process.env.NOTIFY_EMAIL.split(','), subject: `Receipt uploaded · ${o.no}`, text }),
    }));
  }
  if (process.env.TELEGRAM_BOT_TOKEN && process.env.TELEGRAM_CHAT_ID) {
    jobs.push(fetch(`https://api.telegram.org/bot${process.env.TELEGRAM_BOT_TOKEN}/sendMessage`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ chat_id: process.env.TELEGRAM_CHAT_ID, text: `🧾 ${text}` }),
    }));
  }
  (await Promise.allSettled(jobs)).forEach(r => r.status === 'rejected' && console.error('notify failed', r.reason));
}
