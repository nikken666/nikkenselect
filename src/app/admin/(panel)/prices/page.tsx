import { q } from '@/lib/db';
import { savePrices } from '../../actions';

const v = (sen: number) => (sen / 100).toFixed(2);

export default async function Prices({ searchParams }: { searchParams: { saved?: string } }) {
  const rows = await q<any>(`SELECT p.id, p.sku, p.name_en, p.name_zh, p.retail_price, p.trade_price, p.shop_price, p.active, b.name AS brand
    FROM products p LEFT JOIN brands b ON b.id=p.brand_id ORDER BY b.name, p.sort, p.id`);
  const inp = (name: string, val: number, ph?: string) => <input type="text" inputMode="decimal" name={name} defaultValue={val ? v(val) : ''} placeholder={ph}
    style={{ width: 110, textAlign: 'right', padding: '8px 10px', fontVariantNumeric: 'tabular-nums' }} aria-label={name} />;
  return (<>
    <h1>Prices 价格</h1>
    <p className="muted" style={{ margin: 0 }}>Price per piece in RM. Individuals pay the retail price, approved workshops the workshop price, approved parts shops the parts shop price.
      Membership tiers then take their % off (set under Membership). An empty parts shop price uses the workshop price.</p>
    {searchParams.saved && <p className="paid" style={{ margin: 0 }}>Prices saved.</p>}
    <form action={savePrices} className="stack">
      <div className="tbl"><table><thead><tr><th>Part no.</th><th>Product</th><th>Brand</th>
        <th className="num">Retail 零售价</th><th className="num">Workshop 车行价</th><th className="num">Parts shop 门市店价</th><th className="num">Workshop saves</th></tr></thead><tbody>
        {rows.map(p => <tr key={p.id} style={p.active ? undefined : { opacity: .5 }}>
          <td>{p.sku}</td><td>{p.name_en}<br /><span className="muted">{p.name_zh}</span></td><td>{p.brand}</td>
          <td className="num">{inp(`retail_${p.id}`, p.retail_price)}</td>
          <td className="num">{inp(`workshop_${p.id}`, p.trade_price)}</td>
          <td className="num">{inp(`shop_${p.id}`, p.shop_price, '= workshop')}</td>
          <td className="num muted">{p.retail_price && p.trade_price ? `${Math.round((1 - p.trade_price / p.retail_price) * 100)}%` : ''}</td>
        </tr>)}
      </tbody></table></div>
      <div className="row-actions"><button className="btn sm">Save all prices</button></div>
    </form>
  </>);
}
