'use client';
import React, { useEffect, useMemo, useState } from 'react';
import { mapLinks } from '@/lib/maps';
import { DICT, type Lang, type Key } from '@/lib/i18n';

type P = { id: number; sku: string; brand: string; category: string; line: string; name_en: string; name_zh: string; name_ms: string; features_en: string; features_zh: string; features_ms: string; image_url: string; price: number; retail_price: number; sided: boolean; stock: number; warranty: string; vehicles: number[] };
type Data = {
  products: P[]; vehicles: { id: number; make: string; model: string; years: string; gen?: string; engine?: string; cc?: number; trans?: string }[]; brands: string[];
  categories: { key: string; name_en: string; name_zh: string; name_ms: string }[]; pickups: { id: number; name: string; address: string; hours: string; lat?: number | null; lng?: number | null }[]; banners?: { id: number; image_url: string; link: string; title: string }[];
  shipping: { peninsular: number; east: number; freeOver: number }; whatsapp: string; notice: string; onlinePayment: boolean; onlineFee: { pct: number; fixed: number };
};
type Acct = { company: string; status: string; name: string; phone: string; email: string; address: string; state: string } | null;
type Line = { id: number; s: string; q: number };

const EAST = ['Sabah', 'Sarawak', 'Labuan'];
const rm = (sen: number) => 'RM ' + (sen / 100).toLocaleString('en-MY', { minimumFractionDigits: sen % 100 ? 2 : 0, maximumFractionDigits: 2 });
const ls = {
  get<T>(k: string, d: T): T { try { const v = localStorage.getItem('ns_' + k); return v ? JSON.parse(v) : d; } catch { return d; } },
  set(k: string, v: unknown) { try { localStorage.setItem('ns_' + k, JSON.stringify(v)); } catch { } },
};
const vSpec = (v: { years: string; gen?: string; cc?: number }) => [v.gen, v.years, v.cc ? `${v.cc}cc` : ''].filter(Boolean).join(' · ');
const vLabel = (v: { make: string; model: string; years: string; gen?: string; engine?: string; cc?: number; trans?: string }) => `${v.make} ${v.model}${v.engine ? ` ${v.engine}` : ''}${v.trans ? ` ${v.trans}` : ''}${vSpec(v) ? ` (${vSpec(v)})` : ''}`;

/** Car picker for customers: off for now (same as the app); each product still lists the cars it fits. */
const CAR_PICKER = false;

export default function Shop({ data, states, account, trade }: { data: Data; states: string[]; account: Acct; trade: boolean }) {
  const [lang, setLang] = useState<Lang>('en');
  const [tab, setTab] = useState<'shop' | 'car' | 'cart' | 'acct'>('shop');
  const [car, setCar] = useState<number | null>(null);
  const [make, setMake] = useState('');
  const [cart, setCart] = useState<Line[]>([]);
  const [orders, setOrders] = useState<{ no: string; t: string; total: number; date: string }[]>([]);
  const [fb, setFb] = useState(''); const [fc, setFc] = useState('all');
  const [open, setOpen] = useState<P | null>(null);
  const [toast, setToast] = useState('');
  const [loaded, setLoaded] = useState(false);
  const t = (k: Key) => DICT[lang][k];
  const nm = (p: P) => p[`name_${lang}` as const] || p.name_en;
  const cn = (c: Data['categories'][number]) => c[`name_${lang}` as const] || c.name_en;

  useEffect(() => {
    const L = ls.get<Lang>('lang', (navigator.language || '').startsWith('zh') ? 'zh' : (navigator.language || '').startsWith('ms') ? 'ms' : 'en');
    setLang(L); const c = ls.get<number | null>('car', null);
    if (c && data.vehicles.some(v => v.id === c)) { setCar(c); setMake(data.vehicles.find(v => v.id === c)!.make); }
    setCart(ls.get<Line[]>('cart', []).filter(l => data.products.some(p => p.id === l.id)));
    setOrders(ls.get('orders', [])); setLoaded(true);
  }, [data]);
  useEffect(() => { if (loaded) { ls.set('lang', lang); ls.set('car', car); ls.set('cart', cart); } document.documentElement.lang = lang === 'zh' ? 'zh-Hans' : lang; }, [lang, car, cart, loaded]);
  useEffect(() => { if (!toast) return; const h = setTimeout(() => setToast(''), 1600); return () => clearTimeout(h); }, [toast]);

  const fits = (p: P) => !CAR_PICKER || !car || p.vehicles.includes(car);
  const carObj = CAR_PICKER ? data.vehicles.find(v => v.id === car) : undefined;
  const count = cart.reduce((a, l) => a + l.q, 0);
  const go = (x: typeof tab) => { setTab(x); setOpen(null); window.scrollTo(0, 0); };

  const Finder = () => {
    const makes = [...new Set(data.vehicles.map(v => v.make))];
    return (
      <div className="finder"><h2>{t('find')}</h2>
        <div className="row">
          <div><label className="lab" htmlFor="mk">{t('make')}</label>
            <select id="mk" value={make} onChange={e => { setMake(e.target.value); setCar(null); }}>
              <option value="">{t('choose')}</option>{makes.map(m => <option key={m}>{m}</option>)}
            </select></div>
          <div><label className="lab" htmlFor="md">{t('model')}</label>
            <select id="md" value={car ?? ''} disabled={!make} onChange={e => setCar(e.target.value ? +e.target.value : null)}>
              <option value="">{t('choose')}</option>{data.vehicles.filter(v => v.make === make).map(v => <option key={v.id} value={v.id}>{v.model}{v.engine ? ` ${v.engine}` : ''}{v.trans ? ` ${v.trans}` : ''}{vSpec(v) ? ` (${vSpec(v)})` : ''}</option>)}
            </select></div>
        </div>
        {carObj && <div className="fitbar"><span className="muted">{t('fitsFor')}</span><b>{vLabel(carObj)}</b><button className="chipx" onClick={() => { setCar(null); setMake(''); }}>{t('clear')} ×</button></div>}
      </div>);
  };
  const Card = ({ p }: { p: P }) => (
    <button className={'card' + (fits(p) ? '' : ' nofit')} onClick={() => setOpen(p)}>
      <div className="ph">{p.image_url ? <img src={p.image_url} alt="" /> : null}</div>
      <span className="badge" style={p.line ? undefined : { color: 'var(--muted)' }}>{p.brand}{p.line ? ` · ${p.line}` : ''}</span>
      <span className="nm">{nm(p)}</span>
      <span className="pr"><span className="price">{rm(p.price)}</span>{trade && p.price !== p.retail_price && <span className="was">{rm(p.retail_price)}</span>}</span>
      {car ? (fits(p) ? <span className="fitok">✓ {t('fits')}</span> : <span className="fitno">{t('noFit')}</span>) : null}
    </button>);

  const shopView = () => {
    const list = data.products.filter(p => (!fb || p.brand === fb) && (fc === 'all' || p.category === fc)).sort((a, b) => +fits(b) - +fits(a));
    return (<div className="wrap">
      {data.banners?.length ? <div className="banners" aria-label="NIKKEN products">{data.banners.map(b => {
        const [kind, v] = [b.link.split(':')[0], b.link.slice(b.link.indexOf(':') + 1)];
        const onClick = (e: React.MouseEvent) => {
          if (kind === 'cat') { e.preventDefault(); setFc(v); document.getElementById('plist')?.scrollIntoView({ behavior: 'smooth' }); }
          else if (kind === 'product') { e.preventDefault(); const p = data.products.find(x => x.sku === v); if (p) setOpen(p); }
        };
        return <a key={b.id} href={/^https:/.test(b.link) ? b.link : '#'} onClick={onClick} target={/^https:/.test(b.link) ? '_blank' : undefined} rel="noopener"><img src={b.image_url} alt={b.title || 'NIKKEN'} /></a>;
      })}</div> : null}
      <section className="section"><span className="eyebrow">Nikken Select · 日研优选</span><h1>{t('hello')}</h1><p className="muted" style={{ margin: 0 }}>{t('helloSub')}</p></section>
      {CAR_PICKER ? Finder() : null}
      <section className="section" id="plist">
        <div className="mode"><h2 style={{ flex: 1 }}>{t('all')}</h2><span className={'pill ' + (trade ? 'trade' : 'retail')}>{trade ? t('trade') : t('retail')}</span></div>
        {data.brands.length > 1 && <div className="chips"><button aria-pressed={!fb} onClick={() => setFb('')}>{t('allB')}</button>{data.brands.map(b => <button key={b} aria-pressed={fb === b} onClick={() => setFb(b)}>{b}</button>)}</div>}
        {data.categories.length > 1 && <div className="chips"><button aria-pressed={fc === 'all'} onClick={() => setFc('all')}>{t('c_all')}</button>{data.categories.map(c => <button key={c.key} aria-pressed={fc === c.key} onClick={() => setFc(c.key)}>{cn(c)}</button>)}</div>}
        <div className="grid">{list.map(p => <Card key={p.id} p={p} />)}</div>
      </section>
      <p className="by">{t('operated')}</p>
    </div>);
  };

  return (<>
    <header><div className="wrap">
      <div className="brand"><img src="/logo.svg" alt="Nikken Select 日研优选" style={{ height: 36, width: 'auto' }} /></div>
      <div className="langs" role="group" aria-label="Language">{(['en', 'zh', 'ms'] as Lang[]).map(l => <button key={l} aria-pressed={lang === l} onClick={() => setLang(l)}>{l === 'en' ? 'EN' : l === 'zh' ? '中文' : 'BM'}</button>)}</div>
    </div></header>
    {data.notice && <div className="demo"><div className="wrap">{data.notice}</div></div>}
    <main>
      {tab === 'shop' && shopView()}
      {tab === 'car' && <div className="wrap"><section className="section">{Finder()}</section><section className="section"><div className="grid">{data.products.filter(fits).map(p => <Card key={p.id} p={p} />)}</div></section></div>}
      {tab === 'cart' && <Checkout {...{ data, states, account, trade, cart, setCart, t, nm, lang, go, onPlaced: (o: any) => { const next = [{ no: o.no, t: o.token, total: o.total, date: new Date().toLocaleDateString('en-MY') }, ...orders].slice(0, 30); setOrders(next); ls.set('orders', next); ls.set('cart', []); setCart([]); } }} />}
      {tab === 'acct' && <div className="wrap">
        <section className="section"><h1>{t('acct')}</h1></section>
        <section className="finder"><h2>{t('tradeTitle')}</h2>
          {account ? <><p style={{ margin: 0 }}>{t('signedAs')} <b>{account.company || account.name}</b></p>{account.status === 'pending' && <span className="pill retail" style={{ alignSelf: 'flex-start' }}>{t('pending')}</span>}
            <form action="/api/trade/logout" method="post"><button className="btn ghost">{t('logout')}</button></form></>
            : <><p className="note" style={{ margin: 0 }}>{t('tradeSub')}</p><a className="btn" style={{ textAlign: 'center', textDecoration: 'none' }} href="/trade">{t('tradeLogin')}</a></>}
        </section>
        <section className="section"><h2>{t('orders')}</h2>
          {orders.length ? <div className="list">{orders.map(o => <a key={o.no} className="li" href={`/order/${o.no}?t=${o.t}`} style={{ gridTemplateColumns: '1fr auto', textDecoration: 'none' }}><div className="t"><b>{o.no}</b><span className="muted">{o.date}</span></div><b className="price" style={{ fontSize: 18 }}>{rm(o.total)}</b></a>)}</div> : <div className="empty">{t('noOrders')}</div>}
        </section>
        {data.whatsapp && <a className="btn ghost" style={{ textAlign: 'center', textDecoration: 'none', display: 'block' }} href={`https://wa.me/${data.whatsapp.replace(/\D/g, '')}`} target="_blank" rel="noopener">{t('contactWa')} · {data.whatsapp}</a>}
        <p className="by">{t('operated')}</p>
      </div>}
    </main>
    <nav className="tabs"><div className="wrap">
      {([['shop', 'tShop', 'M4 7h16l-1.5 11a2 2 0 0 1-2 1.7H7.5a2 2 0 0 1-2-1.7Z M9 7V6a3 3 0 0 1 6 0v1'], ['car', 'tCar', 'M3 15v-3l2-5h14l2 5v3 M3 15h18v3H3z'], ['cart', 'tCart', 'M2 3h3l2.5 12.5h11.5L21 7H6'], ['acct', 'tAcct', 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8z M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6']] as const).filter(([k]) => CAR_PICKER || k !== 'car').map(([k, l, d]) =>
        <button key={k} aria-current={tab === k ? 'page' : undefined} onClick={() => go(k)}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d={d} /></svg>
          <span>{t(l)}</span>{k === 'cart' && count > 0 && <span className="count">{count}</span>}
        </button>)}
    </div></nav>
    {open && <ProductSheet p={open} {...{ t, nm, lang, trade, car, carObj, data, fits, onClose: () => setOpen(null), onAdd: (s: string, q: number) => { setCart(c => { const ex = c.find(x => x.id === open.id && x.s === s); return ex ? c.map(x => x === ex ? { ...x, q: x.q + q } : x) : [...c, { id: open.id, s, q }]; }); setOpen(null); setToast(t('added')); } }} />}
    {toast && <div className="toast">{toast}</div>}
  </>);
}

function ProductSheet({ p, t, nm, lang, trade, carObj, data, fits, onClose, onAdd }: any) {
  const [side, setSide] = useState(p.sided ? 'LR' : ''); const [q, setQ] = useState(1);
  const u = side === 'LR' ? 2 : 1;
  const fitList = data.vehicles.filter((v: any) => p.vehicles.includes(v.id)).map(vLabel);
  const feats = String(p[`features_${lang}`] || p.features_en).split('\n').filter(Boolean);
  useEffect(() => { const k = (e: KeyboardEvent) => e.key === 'Escape' && onClose(); addEventListener('keydown', k); return () => removeEventListener('keydown', k); }, [onClose]);
  return (<div className="sheet" onClick={e => e.target === e.currentTarget && onClose()}><div className="panel" role="dialog" aria-label={nm(p)}>
    <div className="top"><span className="badge" style={p.line ? undefined : { color: 'var(--muted)' }}>{p.brand}{p.line ? ` · ${p.line}` : ''}</span><button className="x" onClick={onClose} aria-label="Close">×</button></div>
    <div className="hero">{p.image_url && <img src={p.image_url} alt="" />}</div>
    <h2 style={{ fontSize: 26 }}>{nm(p)}</h2>
    <div style={{ display: 'flex', gap: 8, alignItems: 'baseline', flexWrap: 'wrap' }}><span className="price" style={{ fontSize: 28 }}>{rm(p.price * u)}</span><span className="muted">{side === 'LR' ? t('LR') : t('perPc')}</span>{trade && <><span className="pill trade">{t('trade')}</span>{p.price !== p.retail_price && <span className="was">{rm(p.retail_price * u)}</span>}</>}</div>
    {carObj && (fits(p) ? <span className="fitok">✓ {t('fits')} · {vLabel(carObj)}</span> : <span className="fitno">{t('noFit')}</span>)}
    {p.sided && <div><label className="lab">{t('side')}</label><div className="seg">{['L', 'R', 'LR'].map(s => <button key={s} aria-pressed={s === side} onClick={() => setSide(s)}>{t(s as Key)}</button>)}</div></div>}
    <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}><span className="lab" style={{ margin: 0 }}>{t('qty')}</span><div className="qty"><button onClick={() => setQ(Math.max(1, q - 1))} aria-label="−">−</button><span>{q}</span><button onClick={() => setQ(Math.min(999, q + 1))} aria-label="+">+</button></div></div>
    <button className="btn" onClick={() => onAdd(side, q)}>{t('add')} · {rm(p.price * u * q)}</button>
    {feats.length > 0 && <ul className="feat">{feats.map((f: string) => <li key={f}>{f}</li>)}</ul>}
    <dl className="specs"><dt>{t('sku')}</dt><dd>{p.sku}</dd>{fitList.length > 0 && <><dt>{t('partFor')}</dt><dd>{fitList.join(', ')}</dd></>}
      {p.warranty && <><dt>{t('warranty')}</dt><dd>{p.warranty}</dd></>}
      <dt>{t('stock')}</dt><dd>{p.stock > 5 ? t('inStock') : p.stock > 0 ? t('lowStock') : t('outStock')}</dd></dl>
  </div></div>);
}

function Checkout({ data, states, account, trade, cart, setCart, t, nm, lang, go, onPlaced }: any) {
  const [how, setHow] = useState<'pickup' | 'deliver'>('pickup');
  const [pickupId, setPickupId] = useState<number>(data.pickups[0]?.id ?? 0);
  const [pay, setPay] = useState('pickup');
  const [f, setF] = useState({ name: account?.name || '', phone: account?.phone || '', email: account?.email || '', address: account?.address || '', state: account?.state || 'Selangor', note: '' });
  const [err, setErr] = useState(''); const [busy, setBusy] = useState(false); const [done, setDone] = useState<any>(null);
  useEffect(() => { try { const s = JSON.parse(localStorage.getItem('ns_contact') || 'null'); if (s && !account) setF(x => ({ ...x, ...s, note: '' })); } catch { } }, [account]);
  const lines = cart.map((l: Line) => ({ l, p: data.products.find((p: P) => p.id === l.id) as P })).filter((x: any) => x.p);
  const sub = lines.reduce((a: number, { l, p }: any) => a + p.price * (l.s === 'LR' ? 2 : 1) * l.q, 0);
  const ship = how !== 'deliver' ? 0 : data.shipping.freeOver > 0 && sub >= data.shipping.freeOver ? 0 : EAST.includes(f.state) ? data.shipping.east : data.shipping.peninsular;
  const pays = [...(how === 'pickup' ? ['pickup'] : []), 'whatsapp', ...(how === 'deliver' ? ['cod'] : []), ...(data.onlinePayment ? ['online'] : [])];
  const fee = pay === 'online' ? Math.round((sub + ship) * data.onlineFee.pct / 100) + data.onlineFee.fixed : 0;
  const feeName = [data.onlineFee.pct ? data.onlineFee.pct + '%' : '', data.onlineFee.fixed ? rm(data.onlineFee.fixed) : ''].filter(Boolean).join(' + ');
  const feeTxt = feeName ? ` (+${feeName})` : '';
  const onlineExtra = data.onlinePayment && feeName ? Math.round((sub + ship) * data.onlineFee.pct / 100) + data.onlineFee.fixed : 0;
  const saveTxt = (k: string) => (onlineExtra > 0 && (k === 'pickup' || k === 'whatsapp') ? ` · ${t('saveFee').replace('{fee}', feeName)} (${rm(onlineExtra)})` : '');
  useEffect(() => { if (!pays.includes(pay)) setPay(how === 'pickup' ? 'pickup' : 'whatsapp'); }, [how]); // eslint-disable-line
  const set = (k: string) => (e: any) => setF({ ...f, [k]: e.target.value });

  if (done) return (<div className="wrap"><section className="section" style={{ alignItems: 'flex-start' }}><div className="okmark">✓</div>
    <h1>{lang === 'zh' ? '下单成功' : lang === 'ms' ? 'Pesanan dibuat' : 'Order placed'}</h1><p style={{ margin: 0 }}><b>{done.no}</b></p>
    <a className="btn" style={{ textAlign: 'center', textDecoration: 'none' }} href={`/order/${done.no}?t=${done.token}`}>{lang === 'zh' ? '查看订单' : lang === 'ms' ? 'Lihat pesanan' : 'View order'}</a>
    <button className="btn ghost" onClick={() => go('shop')}>{t('browse')}</button></section></div>);
  if (!lines.length) return <div className="wrap"><section className="section"><h1>{t('cart')}</h1><div className="empty"><p>{t('emptyCart')}</p><button className="btn ghost" onClick={() => go('shop')}>{t('browse')}</button></div></section></div>;

  const place = async () => {
    setErr('');
    if (!f.name.trim() || !f.phone.trim()) return setErr(t('need'));
    if (how === 'deliver' && (!f.address.trim() || !f.state)) return setErr(t('needAddr'));
    setBusy(true);
    try { localStorage.setItem('ns_contact', JSON.stringify({ name: f.name, phone: f.phone, email: f.email, address: f.address, state: f.state })); } catch { }
    try {
      const r = await fetch('/api/orders', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ items: cart.map((l: Line) => ({ id: l.id, side: l.s, qty: l.q })), ...f, fulfilment: how, pickupId, payment: pay, lang }) });
      const j = await r.json();
      if (!r.ok) throw new Error(j.error || 'failed');
      onPlaced(j);
      if (j.payUrl) { window.location.href = j.payUrl; return; }
      if (pay === 'whatsapp') { window.location.href = `/order/${j.no}?t=${j.token}`; return; } // straight to the transfer details, QR and receipt upload
      setDone(j);
    } catch (e: any) { setErr(e.message === 'missing_address' ? t('needAddr') : t('failed')); } finally { setBusy(false); }
  };
  const Opt = ({ name, val, cur, onPick, b, s }: any) => <label className="opt"><input type="radio" name={name} checked={val === cur} onChange={() => onPick(val)} /><div><b>{b}</b><span>{s}</span></div></label>;
  return (<div className="wrap">
    <section className="section"><h1>{t('cart')}</h1><div className="list">{lines.map(({ l, p }: any, i: number) => { const u = l.s === 'LR' ? 2 : 1; return (
      <div className="li" key={i}><img src={p.image_url} alt="" /><div className="t"><b>{nm(p)}</b><span className="muted">{l.s ? t(l.s) + ' · ' : ''}{l.q} × {rm(p.price * u)}</span></div>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 4 }}><b className="price" style={{ fontSize: 18 }}>{rm(p.price * u * l.q)}</b><button className="chipx" onClick={() => setCart(cart.filter((x: Line) => x !== l))}>{t('remove')}</button></div></div>); })}</div></section>
    <section className="section"><h2>{t('how')}</h2><div className="opts">
      <Opt name="how" val="pickup" cur={how} onPick={setHow} b={t('pickup')} s={t('pickupS')} />
      <Opt name="how" val="deliver" cur={how} onPick={setHow} b={t('deliver')} s={`${t('deliverS')} · ${rm(data.shipping.peninsular)} / Sabah, Sarawak ${rm(data.shipping.east)}`} /></div>
      {how === 'pickup' ? <div><label className="lab" htmlFor="pp">{t('where')}</label><select id="pp" value={pickupId} onChange={e => setPickupId(+e.target.value)}>{data.pickups.map((p: any) => <option key={p.id} value={p.id}>{p.name}</option>)}</select>
        {(() => { const p = data.pickups.find((x: any) => x.id === pickupId); if (!p) return null; const m = mapLinks(p);
          return <><p className="note" style={{ margin: '6px 0 0' }}>{p.address}{p.hours ? ` · ${p.hours}` : ''}</p><span className="maps"><a href={m.waze} target="_blank" rel="noopener">Waze ↗</a><a href={m.google} target="_blank" rel="noopener">Google Maps ↗</a></span></>; })()}</div>
        : <><div><label className="lab" htmlFor="st">{t('state')}</label><select id="st" value={f.state} onChange={set('state')}>{states.map((s: string) => <option key={s}>{s}</option>)}</select></div>
          <div><label className="lab" htmlFor="ad">{t('addr')}</label><textarea id="ad" value={f.address} onChange={set('address')} autoComplete="street-address" /></div></>}
      <div className="finder" style={{ gap: 8 }}>
        <div><label className="lab" htmlFor="nm">{t('name')}</label><input type="text" id="nm" value={f.name} onChange={set('name')} autoComplete="name" /></div>
        <div><label className="lab" htmlFor="ph">{t('phone')}</label><input type="tel" id="ph" value={f.phone} onChange={set('phone')} placeholder="+60 12-345 6789" autoComplete="tel" /></div>
        <div><label className="lab" htmlFor="em">{t('email')}</label><input type="text" id="em" inputMode="email" value={f.email} onChange={set('email')} autoComplete="email" /></div>
        <div><label className="lab" htmlFor="nt">{t('note')}</label><input type="text" id="nt" value={f.note} onChange={set('note')} /></div>
      </div></section>
    <section className="section"><h2>{t('pay')}</h2><div className="opts">{pays.map(k => <Opt key={k} name="pay" val={k} cur={pay} onPick={setPay}
      b={k === 'online' ? t('online') + feeTxt : k === 'whatsapp' ? t('wa') + saveTxt(k) : k === 'pickup' ? t('atPick') + saveTxt(k) : t('cod')} s={k === 'online' ? t('onlineS') : k === 'whatsapp' ? t('waS') : k === 'pickup' ? t('atPickS') : t('codS')} />)}</div></section>
    <section className="section"><div className="sum"><span className="muted">{t('subtotal')}</span><span>{rm(sub)}</span><span className="muted">{t('delivery')}</span><span>{how === 'deliver' ? (ship ? rm(ship) : t('free')) : t('free')}</span>{fee > 0 && <><span className="muted">{t('fee')}</span><span>{rm(fee)}</span></>}<span className="tot">{t('total')}</span><span className="tot">{rm(sub + ship + fee)}</span></div>
      {err && <p className="err">{err}</p>}<button className="btn" disabled={busy} onClick={place}>{busy ? t('placing') : t('place')}</button></section>
  </div>);
}
