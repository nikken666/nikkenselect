import { getTiers, membershipRules, KIND_LABEL } from '@/lib/pricing';
import { saveTier, deleteTier, saveRules } from '../../actions';

export default async function Membership({ searchParams }: { searchParams: { saved?: string; e?: string } }) {
  const [tiers, rules] = await Promise.all([getTiers(), membershipRules()]);
  const Row = ({ t }: { t: { id: number | 'new'; name: string; mark: string; min_points: number; discount_pct: number } }) => (
    <form key={`${t.id}-${t.name}-${t.min_points}-${t.discount_pct}`} action={saveTier} className="row-actions" style={{ padding: '10px 12px', borderTop: '1px solid var(--line)' }}>
      <input type="hidden" name="id" value={t.id} />
      <div><label className="lab">Tier name</label><input type="text" name="name" defaultValue={t.name} placeholder="e.g. Platinum" style={{ width: 150 }} required /></div>
      <div><label className="lab">Stamp (1–2 characters)</label><input type="text" name="mark" defaultValue={t.mark} placeholder="e.g. 松" style={{ width: 90 }} /></div>
      <div><label className="lab">From points</label><input type="text" inputMode="numeric" name="min_points" defaultValue={t.min_points} style={{ width: 120 }} /></div>
      <div><label className="lab">Extra discount %</label><input type="text" inputMode="decimal" name="discount_pct" defaultValue={t.discount_pct} style={{ width: 100 }} /></div>
      <button className="btn sm" style={{ alignSelf: 'flex-end' }}>{t.id === 'new' ? 'Add tier' : 'Save'}</button>
    </form>
  );
  return (<>
    <h1>Membership 会员等级</h1>
    <p className="muted" style={{ margin: 0 }}>Customers earn points on goods in <b>completed</b> orders. Enough points move them up a tier, and each tier takes an extra % off their price (retail, workshop or parts shop price).</p>
    {searchParams.saved && <p className="paid" style={{ margin: 0 }}>Saved.</p>}
    {searchParams.e && <p className="err">Give the tier a name.</p>}
    <div className="panelbox" style={{ padding: 0, gap: 0 }}>
      <b style={{ padding: '14px 12px 4px' }}>Tiers 等级</b>
      {tiers.map(t => <div key={t.id} style={{ display: 'flex', alignItems: 'flex-end', gap: 8 }}><div style={{ flex: 1 }}><Row t={t} /></div>
        {t.min_points > 0 ? <form action={deleteTier} style={{ padding: '0 12px 10px' }}><input type="hidden" name="id" value={t.id} /><button className="chipx">Delete</button></form> : null}</div>)}
      <Row t={{ id: 'new', name: '', mark: '', min_points: 0, discount_pct: 0 }} />
    </div>
    <form action={saveRules} className="panelbox"><b>Rules 规则</b>
      <div><span className="lab">Who collects points</span><div className="row-actions">
        {(['workshop', 'shop', 'retail'] as const).map(k => <label key={k} style={{ display: 'flex', gap: 6, alignItems: 'center' }}><input type="checkbox" name={`kind_${k}`} defaultChecked={rules.kinds.includes(k)} /> {KIND_LABEL[k]}</label>)}
      </div></div>
      <div className="form2">
        <div><label className="lab" htmlFor="ppr">Points per RM 1 of goods</label><input type="text" inputMode="decimal" id="ppr" name="points_per_rm" defaultValue={rules.perRm} /></div>
        <div><label className="lab" htmlFor="pm">Count purchases from the last … months (0 = all time)</label><input type="text" inputMode="numeric" id="pm" name="points_months" defaultValue={rules.months} /></div>
      </div>
      <span className="note">Example with 1 point per RM: a workshop that has bought RM 20,000 of parts (completed orders) has 20,000 points. Delivery fees and online payment fees do not count.</span>
      <button className="btn sm">Save rules</button>
    </form>
  </>);
}
