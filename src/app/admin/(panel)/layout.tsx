import { redirect } from 'next/navigation';
import { isAdmin } from '@/lib/auth';
import { logout } from '../actions';

export const dynamic = 'force-dynamic';

export default async function Panel({ children }: { children: React.ReactNode }) {
  if (!(await isAdmin())) redirect('/admin/login');
  return (<>
    <div className="admbar"><div className="in">
      <a href="/admin" style={{ marginRight: 8 }}><img src="/logo.svg" alt="Nikken Select" style={{ height: 30, width: 'auto', display: 'block' }} /></a>
      {[['/admin', 'Orders 订单'], ['/admin/products', 'Products 产品'], ['/admin/prices', 'Prices 价格'], ['/admin/vehicles', 'Car models 车型'], ['/admin/trade', 'Customers 客户'], ['/admin/membership', 'Membership 会员'], ['/admin/import', 'Import 导入'], ['/admin/settings', 'Settings 设置']].map(([h, l]) =>
        <a key={h} className="nav" href={h}>{l}</a>)}
      <a className="nav" href="/" target="_blank" style={{ marginLeft: 'auto' }}>View shop ↗</a>
      <form action={logout}><button className="btn ghost sm">Log out</button></form>
    </div></div>
    <div className="adm">{children}</div>
  </>);
}
