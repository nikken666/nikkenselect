import { q } from '@/lib/db';
import { addVehicle, deleteVehicle } from '../../actions';
import { VEHICLE_ORDER_SQL } from '@/lib/vehicles-my';

export default async function Vehicles() {
  const rows = await q<any>(`SELECT v.*, (SELECT count(*)::int FROM fitments f WHERE f.vehicle_id=v.id) AS parts FROM vehicles v ORDER BY ${VEHICLE_ORDER_SQL}`);
  return (<>
    <h1>Car models 车型</h1>
    <form action={addVehicle} className="panelbox"><b>Add a car model</b><div className="form2">
      <div><label className="lab" htmlFor="make">Make</label><input type="text" id="make" name="make" list="makes" required placeholder="Perodua" /><datalist id="makes">{[...new Set(rows.map(r => r.make))].map(m => <option key={m} value={m} />)}</datalist></div>
      <div><label className="lab" htmlFor="model">Model</label><input type="text" id="model" name="model" required placeholder="Myvi" /></div>
      <div><label className="lab" htmlFor="years">Years (Malaysia)</label><input type="text" id="years" name="years" placeholder="2017–" /></div>
      <div><label className="lab" htmlFor="gen">Generation / chassis code</label><input type="text" id="gen" name="gen" placeholder="M600" /></div>
      <div><label className="lab" htmlFor="engine">Engine</label><input type="text" id="engine" name="engine" placeholder="1.5" /></div>
      <div><label className="lab" htmlFor="cc">cc</label><input type="text" inputMode="numeric" id="cc" name="cc" placeholder="1496" /></div>
      <div><label className="lab" htmlFor="trans">Transmission</label><input type="text" id="trans" name="trans" placeholder="AT 4-speed / MT 5-speed / CVT" /></div>
    </div><button className="btn sm" style={{ alignSelf: 'flex-start' }}>Add</button><span className="note">Then tick which parts fit it on each product page.</span></form>
    <div className="tbl"><table><thead><tr><th>Make</th><th>Model</th><th>Engine</th><th>Gearbox</th><th>Code</th><th>Years</th><th className="num">Parts that fit</th><th></th></tr></thead><tbody>
      {rows.map(v => <tr key={v.id}><td>{v.make}</td><td>{v.model}</td><td>{v.engine}{v.cc ? <span className="muted"> · {v.cc}cc</span> : null}</td><td>{v.trans}</td><td>{v.gen}</td><td>{v.years}</td><td className="num">{v.parts}</td>
        <td><form action={deleteVehicle}><input type="hidden" name="id" value={v.id} /><button className="chipx">Delete</button></form></td></tr>)}
    </tbody></table></div>
  </>);
}
