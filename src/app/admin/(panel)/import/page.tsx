import { importCsv } from '../../actions';

export default function Import({ searchParams }: { searchParams: { n?: string; e?: string; miss?: string; bad?: string } }) {
  const miss = (searchParams.miss || '').split('\n').filter(Boolean), bad = (searchParams.bad || '').split('\n').filter(Boolean);
  return (<>
    <h1>Import products 批量导入</h1>
    {searchParams.n && <p className="paid" style={{ margin: 0 }}>Imported or updated {searchParams.n} products.</p>}
    {searchParams.e && <p className="err">{searchParams.e === 'nofile' ? 'Choose a file first.' : searchParams.e === 'empty' ? 'No product rows found. Use the template: the row with sku, name_en … must stay.' : 'The file could not be read. Save it as .xlsx (Excel) or CSV UTF-8 and try again.'}</p>}
    {bad.length ? <div className="panelbox"><b className="err">Skipped rows (part no., English name and retail price are required)</b><span>{bad.join(', ')}</span></div> : null}
    {miss.length ? <div className="panelbox"><b className="err">Car codes not found — copy them from the Cars sheet</b>
      <span className="note">The other cars on those rows were linked. A code must match the Cars sheet exactly, for example Perodua Myvi 1.5 CVT (2017–).</span>
      <div className="msg">{miss.join('\n')}</div></div> : null}
    <div className="panelbox"><b>1. Download the Excel template 下载模板</b>
      <p style={{ margin: 0 }}>Three sheets: <b>Products</b> (one row per part, with lists for category, brand and left/right), <b>Cars</b> (every car with a code to copy into Fits) and <b>How to</b>.</p>
      <div className="row-actions">
        <a className="btn sm" style={{ textDecoration: 'none' }} href="/api/admin/products.xlsx">Empty template 空白模板</a>
        <a className="btn sm ghost" style={{ textDecoration: 'none' }} href="/api/admin/products.xlsx?current=1">Current products 现有产品</a>
      </div>
      <span className="note">To change prices, stock, OEM numbers or fitment of what is already in the shop, download Current products, edit, and upload it again.</span>
    </div>
    <div className="panelbox"><b>2. Upload 上传</b>
      <p style={{ margin: 0 }}>Existing part numbers are updated, new ones are added. When the file has a Fits column, it replaces each part&apos;s fitment.</p>
      <form action={importCsv} className="row-actions"><input type="file" name="file" accept=".xlsx,.csv,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,text/csv" required /><button className="btn sm">Import</button></form>
      <span className="note">Photos: add an https:// link in the Photo column, or upload each photo on its product page afterwards. CSV files with the same column names also work.</span>
    </div>
  </>);
}
