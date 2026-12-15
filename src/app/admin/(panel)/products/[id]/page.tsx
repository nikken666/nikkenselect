import { notFound } from 'next/navigation';
import { q, one } from '@/lib/db';
import { saveProduct, deleteProduct } from '../../../actions';
import { VEHICLE_ORDER_SQL } from '@/lib/vehicles-my';

export default async function EditProduct({ params }: { params: { id: string } }) {
  const isNew = params.id === 'new';
  const p = isNew ? { sku: '', brand: 'NIKKEN', category: 'suspension', line: '', name_en: '', name_zh: '', name_ms: '', features_en: '', features_zh: '', features_ms: '', image_url: '', retail_price: 0, trade_price: 0, shop_price: 0, sided: false, stock: 0, warranty: '', active: true, sort: 0 }
    : await one<any>('SELECT p.*, b.name AS brand, c.key AS category FROM products p LEFT JOIN brands b ON b.id=p.brand_id LEFT JOIN categories c ON c.id=p.category_id WHERE p.id=$1', [+params.id]);
  if (!p) notFound();
  const [cats, brands, vehicles, fits] = await Promise.all([
    q<any>('SELECT key, name_en FROM categories ORDER BY sort'), q<any>('SELECT name FROM brands ORDER BY name'),
    q<any>(`SELECT id, make, model, years, gen, engine, cc, trans FROM vehicles ORDER BY ${VEHICLE_ORDER_SQL}`),
    isNew ? Promise.resolve([]) : q<any>('SELECT vehicle_id FROM fitments WHERE product_id=$1', [+params.id]),
  ]);
  const has = new Set(fits.map((f: any) => f.vehicle_id));
  const F = (name: string, label: string, v: any, extra: any = {}) => <div><label className="lab" htmlFor={name}>{label}</label><input type="text" id={name} name={name} defaultValue={v} {...extra} /></div>;
  const T = (name: string, label: string, v: string) => <div><label className="lab" htmlFor={name}>{label}</label><textarea id={name} name={name} defaultValue={v} /></div>;
  return (<>
    <a className="link" href="/admin/products">← Products</a>
    <h1>{isNew ? 'Add product' : p.name_en}</h1>
    <form action={saveProduct} className="stack"><input type="hidden" name="id" value={params.id} />
      <div className="panelbox"><b>Basics</b><div className="form2">
        {F('sku', 'Part no. (unique)', p.sku, { required: true })}
        <div><label className="lab" htmlFor="brand">Brand (type a new one to add it)</label><input type="text" id="brand" name="brand" list="brands" defaultValue={p.brand} /><datalist id="brands">{brands.map((b: any) => <option key={b.name} value={b.name} />)}</datalist></div>
        <div><label className="lab" htmlFor="category">Category</label><select id="category" name="category" defaultValue={p.category}>{cats.map((c: any) => <option key={c.key} value={c.key}>{c.name_en}</option>)}</select></div>
        {F('line', 'Product line (e.g. ULTIMAX)', p.line)}
      </div>
        <div><label className="lab" htmlFor="oem">OEM numbers 原厂零件号 (one per line; customers can search by them)</label><textarea id="oem" name="oem" defaultValue={p.oem || ''} placeholder={'48510-0D370\n48510-BZ010'} /></div></div>
      <div className="panelbox"><b>Name and selling points (one point per line)</b><div className="form2">
        {F('name_en', 'Name — English', p.name_en, { required: true })}{F('name_zh', 'Name — 中文', p.name_zh)}{F('name_ms', 'Name — BM', p.name_ms)}
        {T('features_en', 'Points — English', p.features_en)}{T('features_zh', 'Points — 中文', p.features_zh)}{T('features_ms', 'Points — BM', p.features_ms)}
      </div></div>
      <div className="panelbox"><b>Price and stock</b><div className="form2">
        {F('retail', 'Retail price 零售价 (RM, per piece)', (p.retail_price / 100).toFixed(2), { inputMode: 'decimal' })}
        {F('trade', 'Workshop price 车行价 (RM, per piece)', (p.trade_price / 100).toFixed(2), { inputMode: 'decimal' })}
        {F('shop', 'Parts shop price 门市店价 (RM, per piece)', (p.shop_price / 100).toFixed(2), { inputMode: 'decimal' })}
        {F('stock', 'Stock (pieces)', p.stock, { inputMode: 'numeric' })}
        {F('warranty', 'Warranty', p.warranty)}
        {F('sort', 'Sort order (smaller shows first)', p.sort, { inputMode: 'numeric' })}
      </div>
        <label style={{ display: 'flex', gap: 8 }}><input type="checkbox" name="sided" defaultChecked={p.sided} /> Sold per side (customer picks Left / Right / Pair)</label>
        <label style={{ display: 'flex', gap: 8 }}><input type="checkbox" name="active" defaultChecked={p.active} /> Show in shop</label></div>
      <div className="panelbox"><b>Photo</b>
        {p.image_url && <img src={p.image_url} alt="" style={{ height: 140, width: 'auto', objectFit: 'contain', alignSelf: 'flex-start' }} />}
        <input type="hidden" name="image_url" value={p.image_url} />
        <input type="file" name="image" accept="image/png,image/jpeg,image/webp" /><span className="note">PNG with a transparent background looks best. Max 4 MB.</span></div>
      <div className="panelbox"><b>Fits these car models</b>{vehicles.length ? <div className="checks">{vehicles.map((v: any) =>
        <label key={v.id}><input type="checkbox" name="vehicles" value={v.id} defaultChecked={has.has(v.id)} />{v.make} {v.model}{v.engine && ` ${v.engine}`}{v.trans && ` ${v.trans}`} <span className="muted">{[v.gen, v.years, v.cc ? `${v.cc}cc` : ''].filter(Boolean).join(' · ')}</span></label>)}</div>
        : <span className="muted">No car models yet. Add them under Car models.</span>}</div>
      <div className="row-actions"><button className="btn sm">Save product</button></div>
    </form>
    {!isNew && <form action={deleteProduct}><input type="hidden" name="id" value={params.id} /><button className="btn ghost sm">Delete product</button><span className="note" style={{ marginLeft: 8 }}>Products that are in past orders are hidden instead of deleted.</span></form>}
  </>);
}
