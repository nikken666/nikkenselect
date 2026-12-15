// Order invoice as a PDF (A4), for workshops and parts shops to keep for their accounts.
// Chinese names print with Noto Sans SC (subset to the GB2312 characters, public/invoice). This is the shop's own
// commercial invoice, not an LHDN MyInvois e-Invoice.
import 'server-only';
import { readFile } from 'fs/promises';
import path from 'path';
import { PDFDocument, PDFFont, PDFPage, rgb, StandardFonts } from 'pdf-lib';
import fontkit from '@pdf-lib/fontkit';
import { PAY_EN, SIDE_EN } from './shop';

const RED = rgb(0.808, 0.2, 0.224), INK = rgb(0.09, 0.1, 0.11), SUB = rgb(0.42, 0.42, 0.44), LINE = rgb(0.86, 0.86, 0.88), TILE = rgb(0.96, 0.96, 0.97);
const money = (sen: number) => 'RM ' + (sen / 100).toLocaleString('en-MY', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const day = (d: string | Date) => new Date(d).toLocaleDateString('en-GB', { timeZone: 'Asia/Kuala_Lumpur', day: '2-digit', month: 'short', year: 'numeric' });

// The font and logo are public files (public/invoice): read from disk where the server has them, otherwise fetched
// from the site itself, so this works on any host (Vercel, Netlify, a VPS).
let cache: { reg: Uint8Array; logo: Uint8Array } | null = null;
async function assets(origin: string) {
  if (cache) return cache;
  const get = async (f: string) => {
    try { return await readFile(path.join(process.cwd(), 'public', 'invoice', f)); }
    catch { const r = await fetch(`${origin}/invoice/${f}`); if (!r.ok) throw new Error(`invoice asset ${f}: ${r.status}`); return new Uint8Array(await r.arrayBuffer()); }
  };
  const [reg, logo] = await Promise.all([get('NotoSansSC-Regular-gb2312.ttf'), get('logo.png')]);
  return (cache = { reg, logo });
}

export type Seller = { name: string; reg: string; sst: string; address: string; phone: string; email: string; bank: string };

export async function invoicePdf(o: any, seller: Seller, origin: string) {
  const a = await assets(origin);
  const doc = await PDFDocument.create();
  doc.registerFontkit(fontkit);
  // Latin text uses Helvetica (built in, tiny). Text with Chinese uses Noto Sans SC, embedded whole and only when needed
  // (pdf-lib's subsetting drops glyphs from this font).
  const R0 = await doc.embedFont(StandardFonts.Helvetica), B0 = await doc.embedFont(StandardFonts.HelveticaBold);
  let cjk: PDFFont | null = null;
  const latin = (f: PDFFont, s: string) => { try { f.encodeText(s); return true; } catch { return false; } };
  const pick = async (s: string, bold: boolean) => {
    if (latin(bold ? B0 : R0, s)) return bold ? B0 : R0;
    // one Chinese font for regular and bold keeps the file small (the whole font is embedded)
    return (cjk ??= await doc.embedFont(a.reg));
  };
  const R = R0, B = B0;
  const logo = await doc.embedPng(a.logo);
  doc.setTitle(`Invoice ${o.no}`); doc.setAuthor(seller.name); doc.setCreator('Nikken Select');
  const W = 595.28, H = 841.89, M = 44;
  let page = doc.addPage([W, H]);
  let y = H - M;

  // characters the font lacks (rare names) print as "?", never break the PDF
  const safe = (f: PDFFont, s: string) => [...String(s ?? '').replace(/\u2212/g, '-')].map(ch => { try { f.encodeText(ch); f.widthOfTextAtSize(ch, 10); return ch; } catch { return '?'; } }).join('');
  const fontOf = async (s: string, f: PDFFont) => pick(String(s ?? '').replace(/\u2212/g, '-'), f === B);
  const text = async (p: PDFPage, s: string, x: number, yy: number, size = 9.5, f0: PDFFont = R, color = INK, right = false) => {
    const f = await fontOf(s, f0); const t = safe(f, s); const w = f.widthOfTextAtSize(t, size);
    p.drawText(t, { x: right ? x - w : x, y: yy, size, font: f, color });
  };
  const wrap = async (f0: PDFFont, s: string, size: number, width: number) => {
    const f = await fontOf(s, f0);
    const out: string[] = []; let line = '';
    for (const word of safe(f, s).split(/(\s+)/)) {
      if (f.widthOfTextAtSize(line + word, size) > width && line.trim()) { out.push(line.trim()); line = word.trimStart(); } else line += word;
    }
    if (line.trim()) out.push(line.trim());
    return out.length ? out : [''];
  };

  // header: logo + seller, title + numbers
  const lw = 170, lh = lw * logo.height / logo.width;
  page.drawImage(logo, { x: M, y: y - lh, width: lw, height: lh });
  await text(page, 'INVOICE', W - M, y - 18, 22, B, INK, true);
  await text(page, `No. ${o.no}`, W - M, y - 36, 10, B, INK, true);
  await text(page, `Date ${day(o.created_at)}`, W - M, y - 50, 9.5, R, SUB, true);
  y -= Math.max(lh, 56) + 14;
  let sy = y;
  await text(page, seller.name, M, sy, 10.5, B); sy -= 13;
  for (const l of [seller.reg && `Company no. ${seller.reg}`, seller.sst && `SST no. ${seller.sst}`, ...seller.address.split('\n'), [seller.phone, seller.email].filter(Boolean).join(' · ')].filter(Boolean) as string[]) {
    for (const w of await wrap(R, l, 9, 250)) { await text(page, w, M, sy, 9, R, SUB); sy -= 12; }
  }
  // bill to
  let by = y;
  await text(page, 'BILL TO', W / 2 + 20, by, 8.5, B, SUB); by -= 13;
  const billTo = [o.company || o.name, o.company ? `Attn: ${o.name}` : '', o.phone, o.email, o.fulfilment === 'deliver' ? `${o.address}, ${o.state}` : ''].filter(Boolean);
  for (const [i, l] of billTo.entries()) { for (const w of await wrap(i ? R : B, l, i ? 9 : 10.5, 220)) { await text(page, w, W / 2 + 20, by, i ? 9 : 10.5, i ? R : B, i ? SUB : INK); by -= i ? 12 : 13; } }
  y = Math.min(sy, by) - 14;

  // payment / receiving line
  const paid = o.pay_status === 'paid';
  page.drawRectangle({ x: M, y: y - 28, width: W - 2 * M, height: 30, color: TILE });
  await text(page, `Payment: ${PAY_EN[o.payment] || o.payment}${paid ? ' · Paid' : ' · Not paid yet'}`, M + 10, y - 17, 9.5, B, paid ? rgb(0.14, 0.47, 0.29) : INK);
  await text(page, o.fulfilment === 'pickup' ? `Pick up: ${o.pickup_name || ''}` : 'Delivery', W - M - 10, y - 17, 9.5, R, SUB, true);
  y -= 46;

  // items table
  const cols = { no: M, desc: M + 92, side: M + 300, qty: W - M - 150, unit: W - M - 78, amt: W - M };
  const head = async () => {
    await text(page, 'PART NO.', cols.no, y, 8, B, SUB); await text(page, 'DESCRIPTION', cols.desc, y, 8, B, SUB); await text(page, 'SIDE', cols.side, y, 8, B, SUB);
    await text(page, 'QTY', cols.qty, y, 8, B, SUB, true); await text(page, 'UNIT', cols.unit, y, 8, B, SUB, true); await text(page, 'AMOUNT', cols.amt, y, 8, B, SUB, true);
    y -= 8; page.drawLine({ start: { x: M, y }, end: { x: W - M, y }, thickness: 0.8, color: INK }); y -= 14;
  };
  await head();
  for (const i of o.items) {
    const desc = await wrap(R, i.name, 9, cols.side - cols.desc - 10);
    const h = desc.length * 12 + 6;
    if (y - h < 150) { page = doc.addPage([W, H]); y = H - M; await head(); }
    await text(page, i.sku, cols.no, y, 9);
    for (const [k, d] of desc.entries()) await text(page, d, cols.desc, y - k * 12, 9);
    await text(page, SIDE_EN[i.side] || '', cols.side, y, 9, R, SUB);
    await text(page, String(i.qty), cols.qty, y, 9, R, INK, true);
    await text(page, money(i.unit_price), cols.unit, y, 9, R, INK, true);
    await text(page, money(i.line_total), cols.amt, y, 9, B, INK, true);
    y -= h; page.drawLine({ start: { x: M, y: y + 8 }, end: { x: W - M, y: y + 8 }, thickness: 0.4, color: LINE });
  }

  // totals
  y -= 6;
  const totalsTop = y;
  const row = async (l: string, v: string, bold = false) => { await text(page, l, W - M - 110, y, bold ? 11 : 9.5, bold ? B : R, bold ? INK : SUB, true); await text(page, v, W - M, y, bold ? 11 : 9.5, bold ? B : R, INK, true); y -= bold ? 18 : 14; };
  await row('Subtotal', money(o.subtotal));
  if (o.discount > 0) await row(`Member discount ${o.tier_name || ''} (in prices)`, `−${money(o.discount)}`);
  await row(o.fulfilment === 'pickup' ? 'Pickup' : 'Delivery', o.shipping ? money(o.shipping) : 'Free');
  if (o.fee > 0) await row('Online payment fee', money(o.fee));
  y -= 2; page.drawLine({ start: { x: W - M - 230, y: y + 12 }, end: { x: W - M, y: y + 12 }, thickness: 0.8, color: INK }); y -= 4;
  await row('Total', money(o.total), true);

  // paid stamp, or how to pay
  if (paid) {
    const sx = M + 20, sy2 = totalsTop - 52;
    page.drawRectangle({ x: sx, y: sy2, width: 120, height: 44, borderColor: RED, borderWidth: 2.5, opacity: 0, borderOpacity: 0.85 });
    await text(page, 'PAID', sx + 34, sy2 + 15, 20, B, RED);
  } else if (o.payment === 'whatsapp' && seller.bank) {
    y -= 6; await text(page, 'Pay by bank transfer', M, y, 9.5, B); y -= 13;
    for (const l of [...seller.bank.split('\n'), `Reference: ${o.no}`]) { await text(page, l, M, y, 9, R, SUB); y -= 12; }
  }

  // footer on every page
  for (const p of doc.getPages()) {
    p.drawLine({ start: { x: M, y: 52 }, end: { x: W - M, y: 52 }, thickness: 0.4, color: LINE });
    await text(p, 'Computer-generated invoice. No signature required.', M, 38, 8, R, SUB);
    await text(p, 'Nikken Select', W - M, 38, 8, R, SUB, true);
  }
  return doc.save();
}
