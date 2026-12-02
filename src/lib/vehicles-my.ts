// Common cars on Malaysian roads: by generation and engine, with Malaysian launch years (cars-my.json, checked against
// paultan.org, wapcar.my and the distributors). V below is the first rough list, kept only to replace it.
import type { DB } from './db';
import CARS_JSON from './cars-my.json';
import { createHash } from 'crypto';

const V: Record<string, [string, string][]> = {
  Perodua: [
    ['Kancil', '1994–2009'], ['Kenari', '2000–2009'], ['Kelisa', '2001–2007'], ['Rusa', '1996–2007'], ['Viva', '2007–2014'],
    ['Myvi', '2005–2011'], ['Myvi', '2011–2017'], ['Myvi', '2018–'], ['Axia', '2014–2022'], ['Axia', '2023–'], ['Bezza', '2016–'],
    ['Alza', '2009–2022'], ['Alza', '2022–'], ['Aruz', '2019–'], ['Ativa', '2021–'],
  ],
  Proton: [
    ['Iswara', '1992–2002'], ['Wira', '1993–2009'], ['Perdana', '1995–2010'], ['Waja', '2000–2011'], ['Gen-2', '2004–2012'], ['Savvy', '2005–2011'],
    ['Satria Neo', '2006–2015'], ['Saga', '2008–2016'], ['Saga', '2016–'], ['Persona', '2007–2016'], ['Persona', '2016–'], ['Exora', '2009–'],
    ['Preve', '2012–2020'], ['Suprima S', '2013–2019'], ['Iriz', '2014–'], ['Ertiga', '2016–2019'], ['X50', '2020–'], ['X70', '2018–'],
    ['S70', '2023–'], ['X90', '2023–'],
  ],
  Honda: [
    ['City', '2008–2013'], ['City', '2014–2019'], ['City', '2020–'], ['Jazz', '2008–2013'], ['Jazz', '2014–2020'], ['Civic', '2006–2011'],
    ['Civic', '2012–2015'], ['Civic', '2016–2021'], ['Civic', '2022–'], ['Accord', '2008–2012'], ['Accord', '2013–2019'], ['Accord', '2020–'],
    ['CR-V', '2007–2012'], ['CR-V', '2013–2017'], ['CR-V', '2017–2023'], ['CR-V', '2023–'], ['HR-V', '2015–2021'], ['HR-V', '2022–'],
    ['BR-V', '2017–2022'], ['BR-V', '2023–'], ['WR-V', '2023–'], ['Stream', '2001–2014'],
  ],
  Toyota: [
    ['Vios', '2007–2013'], ['Vios', '2013–2018'], ['Vios', '2019–'], ['Yaris', '2019–'], ['Corolla Altis', '2008–2013'], ['Corolla Altis', '2014–2018'],
    ['Corolla', '2019–'], ['Corolla Cross', '2020–'], ['Camry', '2007–2011'], ['Camry', '2012–2018'], ['Camry', '2019–'], ['Avanza', '2006–2011'],
    ['Avanza', '2012–2021'], ['Veloz', '2022–'], ['Rush', '2018–'], ['Innova', '2005–2015'], ['Innova', '2016–'], ['Hilux', '2005–2015'],
    ['Hilux', '2016–'], ['Fortuner', '2005–2015'], ['Fortuner', '2016–'], ['C-HR', '2018–'], ['Alphard / Vellfire', '2008–2014'], ['Alphard / Vellfire', '2015–2023'],
  ],
  Nissan: [
    ['Latio', '2007–2012'], ['Almera', '2012–2019'], ['Almera', '2020–'], ['Sylphy', '2006–2013'], ['Sylphy', '2014–2019'], ['Teana', '2009–2013'],
    ['Teana', '2014–2019'], ['Grand Livina', '2008–2019'], ['Serena', '2013–2018'], ['Serena', '2018–'], ['X-Trail', '2008–2014'], ['X-Trail', '2015–2022'],
    ['Navara', '2008–2014'], ['Navara', '2015–'],
  ],
  Mazda: [['Mazda2', '2015–'], ['Mazda3', '2014–2019'], ['Mazda3', '2019–'], ['CX-3', '2015–'], ['CX-30', '2020–'], ['CX-5', '2012–2016'], ['CX-5', '2017–'], ['CX-8', '2019–'], ['BT-50', '2012–2021']],
  Mitsubishi: [['Lancer', '2008–2017'], ['ASX', '2010–'], ['Outlander', '2013–'], ['Xpander', '2020–'], ['Triton', '2006–2014'], ['Triton', '2015–2023'], ['Triton', '2024–']],
  Kia: [['Picanto', '2011–'], ['Cerato', '2013–2018'], ['Cerato', '2019–'], ['Sportage', '2016–2021'], ['Carnival', '2022–']],
  Hyundai: [['Elantra', '2016–2020'], ['Tucson', '2015–2021'], ['Starex', '2007–2021']],
  Suzuki: [['Swift', '2006–2010'], ['Swift', '2011–2017'], ['Swift', '2018–']],
  Ford: [['Ranger', '2012–2022'], ['Ranger', '2022–']],
  Isuzu: [['D-Max', '2012–2020'], ['D-Max', '2021–']],
  Volkswagen: [['Polo', '2010–'], ['Vento', '2013–'], ['Golf', '2013–2020']],
  'Mercedes-Benz': [['C-Class W204', '2007–2014'], ['C-Class W205', '2014–2021'], ['C-Class W206', '2022–'], ['E-Class W212', '2010–2016'], ['E-Class W213', '2016–']],
  BMW: [['3 Series E90', '2005–2012'], ['3 Series F30', '2012–2019'], ['3 Series G20', '2019–'], ['5 Series F10', '2010–2016'], ['5 Series G30', '2017–2023']],
  Chery: [['Omoda 5', '2023–'], ['Tiggo 7 Pro', '2023–'], ['Tiggo 8 Pro', '2023–']],
  Haval: [['H6', '2022–'], ['Jolion', '2022–']],
  BYD: [['Atto 3', '2022–'], ['Dolphin', '2023–'], ['Seal', '2023–']],
};

/** Makes in the order customers look for them (most common in Malaysia first). */
export const MAKE_ORDER = Object.keys(V);
export const VEHICLE_ORDER_SQL = `array_position(ARRAY[${MAKE_ORDER.map(m => `'${m}'`).join(',')}]::text[], make) NULLS LAST, make, model, years, cc, engine, trans`;

type Car = { make: string; model: string; gen: string; verified?: boolean; from: number; to: number | null; engines: { l: string; cc: number; code?: string; fuel: string; turbo: boolean; trans?: { type: string; speeds: number | null; drive: string | null }[] }[] };
const CARS = CARS_JSON as Car[];

const engineLabel = (e: Car['engines'][number]) =>
  e.fuel === 'electric' ? e.l : `${e.l}${e.turbo ? ' Turbo' : ''}${e.fuel === 'diesel' ? ' Diesel' : e.fuel === 'hybrid' ? ' Hybrid' : ''}`;
const transLabel = (t: { type: string; speeds: number | null; drive: string | null }) =>
  [t.type === 'EV' ? '' : t.type + (t.speeds && !['CVT', 'e-CVT'].includes(t.type) ? ` ${t.speeds}-speed` : ''), t.drive || ''].filter(Boolean).join(' ');
const span = (y: string) => { const [a, b] = y.split('–'); return [+a || 0, b ? +b : 9999]; };

/** The checked car list (Malaysian years, one row per engine). Replaces the first, rough list once; parts that were
 *  ticked for a rough entry move to every engine of the matching generation. Cars added by staff are left alone. */
export async function ensureMalaysianCars(db: DB) {
  if (!CARS.length) return; // the checked list is not in yet
  const [done] = await db.query("SELECT 1 FROM settings WHERE key='cars_my_v2'");
  if (done) return;
  // two engines of the same size in one generation (e.g. 1KR-DE2 and 1KR-VE) are told apart by the engine code
  const rows = CARS.flatMap(c => c.engines.map(e => {
    const same = c.engines.filter(x => engineLabel(x) === engineLabel(e)).length > 1;
    return [c.make, c.model, `${c.from}–${c.to ?? ''}`, c.gen || '', engineLabel(e) + (same && e.code ? ` ${e.code}` : ''), e.cc || 0] as const;
  }));
  await db.query(`INSERT INTO vehicles (make, model, years, gen, engine, cc, sort)
    SELECT * , 100 FROM unnest($1::text[], $2::text[], $3::text[], $4::text[], $5::text[], $6::int[]) ON CONFLICT DO NOTHING`,
    [0, 1, 2, 3, 4, 5].map(i => rows.map(r => r[i])));
  // the rough first list (and the sample cars): move their parts to the checked rows, then remove them
  const rough = Object.entries(V).flatMap(([make, list]) => list.map(([model, years]) => ({ make, model, years })));
  const old = await db.query<{ id: number; make: string; model: string; years: string }>(
    `SELECT id, make, model, years FROM vehicles WHERE gen = '' AND engine = ''`);
  const fresh = await db.query<{ id: number; make: string; model: string; years: string }>(`SELECT id, make, model, years FROM vehicles WHERE engine <> ''`);
  for (const o of old) {
    if (!rough.some(r => r.make === o.make && r.model === o.model && r.years === o.years)) continue;
    const [a, b] = span(o.years);
    const to = fresh.filter(f => f.make === o.make && f.model === o.model && (() => { const [c, d] = span(f.years); return c <= b && a <= d && Math.abs(c - a) <= 1; })());
    for (const t of to) await db.query('INSERT INTO fitments (product_id, vehicle_id) SELECT product_id, $2 FROM fitments WHERE vehicle_id=$1 ON CONFLICT DO NOTHING', [o.id, t.id]);
    await db.query('DELETE FROM vehicles WHERE id=$1', [o.id]);
  }
  await db.query("INSERT INTO settings (key, value) VALUES ('cars_my_v2', '1') ON CONFLICT (key) DO NOTHING");
}

/** Adds the gearbox (and 2WD / 4WD) to each engine once the checked list has it: one row per engine and gearbox.
 *  Parts ticked for an engine move to every gearbox of that engine. Three statements, so a cold start stays quick. */
export async function ensureGearboxes(db: DB) {
  if (!CARS.some(c => c.engines.some(e => e.trans?.length))) return;
  // an early label of the 2025 Saga, renamed to MC3
  await db.query(`DELETE FROM vehicles v WHERE v.gen = 'MC3 (2026, ''new gen'')' AND NOT EXISTS (SELECT 1 FROM fitments f WHERE f.vehicle_id = v.id)`);
  const [done] = await db.query("SELECT 1 FROM settings WHERE key='cars_my_v3'");
  if (done) return;
  const rows = CARS.flatMap(c => c.engines.flatMap(e => {
    const same = c.engines.filter(x => engineLabel(x) === engineLabel(e)).length > 1;
    const eng = engineLabel(e) + (same && e.code ? ` ${e.code}` : '');
    const labels = [...new Set((e.trans?.length ? e.trans : [null]).map(t => (t ? transLabel(t) : '')))];
    return labels.map(tr => [c.make, c.model, `${c.from}–${c.to ?? ''}`, c.gen || '', eng, e.cc || 0, tr] as const);
  }));
  await db.query(`INSERT INTO vehicles (make, model, years, gen, engine, cc, trans, sort)
    SELECT *, 100 FROM unnest($1::text[], $2::text[], $3::text[], $4::text[], $5::text[], $6::int[], $7::text[]) ON CONFLICT DO NOTHING`,
    [0, 1, 2, 3, 4, 5, 6].map(i => rows.map(r => r[i])));
  const same = `n.make = o.make AND n.model = o.model AND n.years = o.years AND n.gen = o.gen AND n.engine = o.engine AND n.trans <> ''`;
  await db.query(`INSERT INTO fitments (product_id, vehicle_id) SELECT f.product_id, n.id FROM fitments f
    JOIN vehicles o ON o.id = f.vehicle_id JOIN vehicles n ON ${same} WHERE o.trans = '' AND o.engine <> '' ON CONFLICT DO NOTHING`);
  await db.query(`DELETE FROM vehicles o WHERE o.trans = '' AND o.engine <> '' AND EXISTS (SELECT 1 FROM vehicles n WHERE ${same})`);
  await db.query("INSERT INTO settings (key, value) VALUES ('cars_my_v3', '1') ON CONFLICT (key) DO NOTHING");
}

/** Keeps the car list in step with cars-my.json whenever that file changes (rows from the file have sort = 100;
 *  cars staff add themselves are never touched). New rows are added; rows no longer in the file are removed after
 *  their ticked parts move to the matching row (same engine and gearbox, same generation or years). */
export async function syncCarList(db: DB) {
  if (!CARS.some(c => c.engines.some(e => e.trans?.length))) return;
  const hash = createHash('md5').update(JSON.stringify(CARS_JSON)).digest('hex');
  const [cur] = await db.query<{ value: string }>("SELECT value FROM settings WHERE key='cars_my_hash'");
  if (cur?.value === hash) return;
  const rows = CARS.flatMap(c => c.engines.flatMap(e => {
    const same = c.engines.filter(x => engineLabel(x) === engineLabel(e)).length > 1;
    const eng = engineLabel(e) + (same && e.code ? ` ${e.code}` : '');
    const labels = [...new Set((e.trans?.length ? e.trans : [null]).map(t => (t ? transLabel(t) : '')))];
    return labels.map(tr => [c.make, c.model, `${c.from}–${c.to ?? ''}`, c.gen || '', eng, e.cc || 0, tr] as const);
  }));
  const cols = [0, 1, 2, 3, 4, 5, 6].map(i => rows.map(r => r[i]));
  const D = `unnest($1::text[], $2::text[], $3::text[], $4::text[], $5::text[], $6::int[], $7::text[]) AS d(make, model, years, gen, engine, cc, trans)`;
  await db.query(`INSERT INTO vehicles (make, model, years, gen, engine, cc, trans, sort) SELECT d.*, 100 FROM ${D}
    ON CONFLICT (make, model, years, gen, engine, trans) DO UPDATE SET cc = EXCLUDED.cc, sort = 100`, cols);
  const stale = `SELECT v.id FROM vehicles v WHERE v.sort = 100 AND NOT EXISTS (SELECT 1 FROM ${D}
    WHERE d.make = v.make AND d.model = v.model AND d.years = v.years AND d.gen = v.gen AND d.engine = v.engine AND d.trans = v.trans)`;
  await db.query(`INSERT INTO fitments (product_id, vehicle_id)
    SELECT f.product_id, n.id FROM fitments f JOIN vehicles o ON o.id = f.vehicle_id
    JOIN vehicles n ON n.sort = 100 AND n.id <> o.id AND n.make = o.make AND n.model = o.model AND n.engine = o.engine AND n.trans = o.trans AND (n.gen = o.gen OR n.years = o.years)
    WHERE o.id IN (${stale}) AND n.id NOT IN (${stale}) ON CONFLICT DO NOTHING`, cols);
  await db.query(`DELETE FROM vehicles WHERE id IN (${stale})`, cols);
  await db.query("INSERT INTO settings (key, value) VALUES ('cars_my_hash', $1) ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value", [hash]);
}
