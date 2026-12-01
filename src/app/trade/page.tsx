import { redirect } from 'next/navigation';
import bcrypt from 'bcryptjs';
import { q, one } from '@/lib/db';
import { startTrade, tradeCustomer } from '@/lib/auth';
import { STATES } from '@/lib/shop';

export const dynamic = 'force-dynamic';
const norm = (p: string) => p.replace(/[^\d+]/g, '');

async function login(fd: FormData) {
  'use server';
  const phone = norm(String(fd.get('phone') || '')), pw = String(fd.get('password') || '');
  const c = await one<{ id: number; password_hash: string }>('SELECT id, password_hash FROM customers WHERE phone=$1', [phone]);
  if (!c || !(await bcrypt.compare(pw, c.password_hash))) redirect('/trade?e=login');
  await startTrade(c!.id); redirect('/');
}
async function register(fd: FormData) {
  'use server';
  const g = (k: string) => String(fd.get(k) || '').trim();
  const phone = norm(g('phone')), pw = g('password');
  if (!g('company') || !g('contact_name') || phone.length < 8 || pw.length < 6) redirect('/trade?e=fields');
  if (await one('SELECT id FROM customers WHERE phone=$1', [phone])) redirect('/trade?e=exists');
  const kind = g('kind') === 'shop' ? 'shop' : 'workshop';
  const [c] = await q<{ id: number }>(`INSERT INTO customers (kind, company, ssm_no, contact_name, phone, email, address, state, password_hash) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9) RETURNING id`,
    [kind, g('company'), g('ssm_no'), g('contact_name'), phone, g('email'), g('address'), g('state'), await bcrypt.hash(pw, 10)]);
  await startTrade(c.id); redirect('/trade?ok=1');
}

const ERR: Record<string, string> = { login: 'Phone number or password is wrong.', fields: 'Fill in company, contact name, a valid phone number and a password of at least 6 characters.', exists: 'This phone number already has an account. Log in instead.' };

export default async function Trade({ searchParams }: { searchParams: { e?: string; ok?: string } }) {
  const c = await tradeCustomer();
  return (<>
    <header><div className="wrap"><a href="/"><img src="/logo.svg" alt="Nikken Select 日研优选" style={{ height: 36, width: 'auto' }} /></a></div></header>
    <main style={{ paddingBottom: 40 }}><div className="wrap stack">
      <section className="section"><span className="eyebrow">Workshop · Parts shop · 车行 · 门市店</span><h1>Business account</h1>
        <p className="muted" style={{ margin: 0 }}>Approved workshops and parts shops see their own prices. 审核通过的车行和门市店可看到各自的批发价。</p></section>
      {searchParams.e && <p className="err">{ERR[searchParams.e]}</p>}
      {c ? <div className="finder"><b>{c.company || c.contact_name}</b>
        {c.kind === 'retail' ? <p style={{ margin: 0 }}>Individual account — retail prices. 个人账户，按零售价。</p> : c.status === 'approved' ? <p style={{ margin: 0 }} className="paid">Approved — trade prices are on. 已审核，批发价已开启。</p>
          : c.status === 'rejected' ? <p className="err">This application was not approved. Contact NIKKEN for details.</p>
            : <p style={{ margin: 0 }}>Thank you. NIKKEN will review your application and contact you on WhatsApp. 我们会审核并通过 WhatsApp 联系你。</p>}
        <a className="btn" href="/" style={{ textAlign: 'center', textDecoration: 'none' }}>Go to shop</a>
        <form action="/api/trade/logout" method="post"><button className="btn ghost">Log out</button></form></div>
        : <>
          <form action={login} className="finder"><h2>Log in 登录</h2>
            <div><label className="lab" htmlFor="lp">Phone 电话</label><input type="tel" id="lp" name="phone" required autoComplete="tel" /></div>
            <div><label className="lab" htmlFor="lw">Password 密码</label><input type="password" id="lw" name="password" required autoComplete="current-password" style={{ width: '100%', background: 'var(--bg)', border: '1px solid var(--line)', borderRadius: 10, padding: '11px 12px' }} /></div>
            <button className="btn">Log in</button></form>
          <form action={register} className="finder"><h2>Apply for a business account 申请商家账户</h2>
            <div><label className="lab" htmlFor="rkind">Business type 类型</label><select id="rkind" name="kind"><option value="workshop">Workshop 车行</option><option value="shop">Parts shop 门市店</option></select></div>
            {[['company', 'Company / workshop name 公司名', 'organization'], ['ssm_no', 'SSM registration no. SSM 注册号', 'off'], ['contact_name', 'Contact person 联系人', 'name'], ['phone', 'Phone (WhatsApp) 电话', 'tel'], ['email', 'Email 电邮', 'email'], ['address', 'Address 地址', 'street-address']].map(([k, l, ac]) =>
              <div key={k}><label className="lab" htmlFor={'r' + k}>{l}</label><input type={k === 'phone' ? 'tel' : 'text'} id={'r' + k} name={k} autoComplete={ac} required={['company', 'contact_name', 'phone'].includes(k)} /></div>)}
            <div><label className="lab" htmlFor="rstate">State 州属</label><select id="rstate" name="state">{STATES.map(s => <option key={s}>{s}</option>)}</select></div>
            <div><label className="lab" htmlFor="rpw">Password (min. 6) 密码</label><input type="password" id="rpw" name="password" minLength={6} required autoComplete="new-password" style={{ width: '100%', background: 'var(--bg)', border: '1px solid var(--line)', borderRadius: 10, padding: '11px 12px' }} /></div>
            <button className="btn">Submit application</button></form>
        </>}
    </div></main></>);
}
