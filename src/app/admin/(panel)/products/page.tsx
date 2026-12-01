import { q } from '@/lib/db';
import { rm } from '@/lib/shop';

export default async function Products({ searchParams }: { searchParams: { saved?: string } }) {
  const rows = await q<any>(`SELECT p.id, p.sku, p.name_en, p.name_zh, p.image_url, p.retail_price, p.trade_price, p.shop_price, p.stock, p.active, b.name AS brand, c.name_en AS cat,
    (SELECT count(*)::int FROM fitments f WHERE f.product_id=p.id) AS fits FROM products p LEFT JOIN brands b ON b.id=p.brand_id LEFT JOIN categories c ON c.id=p.category_id ORDER BY b.name, p.sort, p.id`);
  return (<>
    <div className="row-actions"><h1 style={{ flex: 1 }}>Products 产品</h1><a className="btn ghost sm" style={{ textDecoration: 'none' }} href="/admin/prices">Edit all prices 批量改价</a><a className="btn sm" style={{ textDecoration: 'none' }} href="/admin/products/new">+ Add product</a></div>
    {searchParams.saved && <p className="paid" style={{ margin: 0 }}>Saved.</p>}
    <div className="tbl"><table><thead><tr><th></th><th>Part no.</th><th>Product</th><th>Brand</th><th>Category</th><th className="num">Retail 零售</th><th className="num">Workshop 车行</th><th className="num">Parts shop 门市店</th><th className="num">Stock</th><th className="num">Car models</th><th>Shown</th></tr></thead><tbody>
      {rows.map(p => <tr key={p.id} style={p.active ? undefined : { opacity: .5 }}>
        <td>{p.image_url && <img src={p.image_url} alt="" style={{ width: 40, height: 40, objectFit: 'contain' }} />}</td>
        <td>{p.sku}</td><td><a className="link" href={`/admin/products/${p.id}`}>{p.name_en}</a><br /><span className="muted">{p.name_zh}</span></td>
        <td>{p.brand}</td><td>{p.cat}</td><td className="num">{rm(p.retail_price)}</td><td className="num">{rm(p.trade_price)}</td><td className="num">{p.shop_price ? rm(p.shop_price) : <span className="muted">= workshop</span>}</td>
        <td className="num" style={p.stock <= 0 ? { color: 'var(--red)' } : undefined}>{p.stock}</td><td className="num">{p.fits}</td><td>{p.active ? 'Yes' : 'Hidden'}</td></tr>)}
    </tbody></table></div>
  </>);
}
