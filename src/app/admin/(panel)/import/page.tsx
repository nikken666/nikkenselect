import { importCsv } from '../../actions';

const SAMPLE = `sku,brand,category,line,name_en,name_zh,name_ms,retail,workshop,shop,sided,stock,warranty,fits,oem
NK-ULX-FS,NIKKEN,suspension,ULTIMAX,ULTIMAX Heavy Duty Front Strut,ULTIMAX 加强型前避震器,Strut Depan ULTIMAX Heavy Duty,289,215,195,yes,20,12 months / 20000 km,Perodua Myvi (2017–);Perodua Axia 1.0 (2014–2023),`;

export default function Import({ searchParams }: { searchParams: { n?: string; e?: string } }) {
  return (<>
    <h1>Import products 批量导入</h1>
    {searchParams.n && <p className="paid" style={{ margin: 0 }}>Imported or updated {searchParams.n} products.</p>}
    {searchParams.e && <p className="err">Choose a CSV file first.</p>}
    <div className="panelbox">
      <p style={{ margin: 0 }}>Upload a CSV saved from Excel (File → Save As → CSV UTF-8). Rows with a part number that already exists are updated; new part numbers are added. Car models in the <b>fits</b> column are created automatically.</p>
      <p className="note" style={{ margin: 0 }}>Columns: sku, brand, category (suspension, drivetrain, steering, brakes, engine, oils or a new one), line, name_en, name_zh, name_ms, retail, workshop and shop (RM per piece), sided (yes/no), stock, warranty, fits (car models separated by ;, optionally with the engine and gearbox: Perodua Myvi 1.5 CVT (2017–)), oem (original part numbers separated by |; customers can search by them).</p>
      <div className="msg" style={{ overflowX: 'auto' }}>{SAMPLE}</div>
      <form action={importCsv} className="row-actions"><input type="file" name="file" accept=".csv,text/csv" required /><button className="btn sm">Import</button></form>
      <span className="note">Photos are added per product afterwards, on each product page.</span>
    </div>
  </>);
}
