import { login } from '../actions';

export default function AdminLogin({ searchParams }: { searchParams: { e?: string } }) {
  return (<main><div className="wrap" style={{ maxWidth: 400 }}><section className="section">
    <img src="/logo.svg" alt="Nikken Select" style={{ height: 40, width: 'auto', alignSelf: 'flex-start' }} />
    <h1>Staff login</h1>
    <form action={login} className="finder">
      <div><label className="lab" htmlFor="pw">Password</label><input type="password" id="pw" name="password" required autoFocus autoComplete="current-password" /></div>
      {searchParams.e && <p className="err">Wrong password.</p>}
      <button className="btn">Log in</button>
    </form></section></div></main>);
}
