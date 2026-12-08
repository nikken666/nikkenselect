// "Add your car" as a short quiz: one question per screen (make → model → years → engine → gearbox).
// A question with only one possible answer is answered automatically. The last screen shows the car and its parts.
import React, { useEffect, useMemo, useState } from 'react';
import { Linking, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Redirect, router, useLocalSearchParams } from 'expo-router';
import { CAR_PICKER } from '../lib/features';
import { ProductCard } from '../components/ProductCard';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useApp } from '../lib/store';
import type { Vehicle } from '../lib/api';
import { carName, carSpec } from '../lib/api';
import { C, head, jp, sk } from '../lib/theme';
import { JP } from '../lib/jp';
import { Icon } from '../components/Icon';
import { CarArt, Hanko } from '../components/Brand';
import { Press, tap, thud } from '../components/UI';
import { NeedsCatalog } from '../components/Screen';

type Step = 'make' | 'model' | 'year' | 'gen' | 'engine' | 'trans';
const STEPS: Step[] = ['make', 'model', 'year', 'gen', 'engine', 'trans'];
const NOW = new Date().getFullYear();
const span = (v: Vehicle) => { const [a, b] = v.years.split('–'); return [+a || 0, b ? +b : NOW]; };
const hasYear = (v: Vehicle, y: number) => { const [a, b] = span(v); return y >= a && y <= b; };
const keyOf = (v: Vehicle, st: Step) =>
  st === 'year' ? '' : st === 'make' ? v.make : st === 'model' ? v.model : st === 'gen' ? `${v.years}|${v.gen || ''}` : st === 'engine' ? `${v.engine || ''}|${v.cc || 0}` : v.trans || '';

export default function AddCar() {
  const lookup = useLocalSearchParams<{ mode?: string }>().mode === 'lookup';
  if (!lookup && !CAR_PICKER) return <Redirect href="/" />; // customers: car picker switched off for now
  return <NeedsCatalog><Quiz /></NeedsCatalog>;
}

function Quiz() {
  const { catalog, t, setCarId, setPartsFilter } = useApp();
  const lookup = useLocalSearchParams<{ mode?: string }>().mode === 'lookup';
  const insets = useSafeAreaInsets();
  const all = catalog!.vehicles;
  const [picks, setPicks] = useState<Partial<Record<Step, string>>>({});
  const [auto, setAuto] = useState<Partial<Record<Step, boolean>>>({});

  const pool = (upto: number) => all.filter(v => STEPS.slice(0, upto).every(st => picks[st] === undefined || (st === 'year' ? hasYear(v, +picks[st]!) : keyOf(v, st) === picks[st])));
  const at = STEPS.findIndex(st => picks[st] === undefined);
  const step = at === -1 ? null : STEPS[at];
  const left = pool(at === -1 ? STEPS.length : at);
  const options = useMemo(() => {
    if (!step) return [];
    if (step === 'year') { const ys = new Set<number>(); left.forEach(v => { const [a, b] = span(v); for (let y = a; y <= b; y++) ys.add(y); }); return [...ys].sort((a, b) => b - a).map(String); }
    return [...new Set(left.map(v => keyOf(v, step)))];
  }, [step, left]); // eslint-disable-line react-hooks/exhaustive-deps
  const car = step ? null : left[0];

  // only one possible answer → answer it and move on
  useEffect(() => {
    if (step && options.length === 1) { setPicks(p => ({ ...p, [step]: options[0] })); setAuto(a => ({ ...a, [step]: true })); }
  }, [step, options]);
  useEffect(() => { if (car) { thud(); if (!lookup) setCarId(car.id, picks.year ? +picks.year : null); } }, [car?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  const pick = (k: string) => { tap(); setPicks(p => ({ ...p, [step!]: k })); };
  const back = () => {
    const last = at === -1 ? STEPS.length - 1 : at - 1;
    let i = last;
    while (i >= 0 && auto[STEPS[i]]) i--; // skip questions that were answered automatically
    if (i < 0) { router.canGoBack() ? router.back() : router.replace('/'); return; }
    const keep = (st: Step, j: number) => j < i;
    setPicks(p => Object.fromEntries(Object.entries(p).filter(([st]) => keep(st as Step, STEPS.indexOf(st as Step)))) as any);
    setAuto(a => Object.fromEntries(Object.entries(a).filter(([st]) => keep(st as Step, STEPS.indexOf(st as Step)))) as any);
  };
  const restart = () => { tap(); setPicks({}); setAuto({}); };
  const close = () => { tap(); router.canGoBack() ? router.back() : router.replace('/'); };
  const wa = (catalog!.whatsapp || '').replace(/\D/g, '');

  const Q: Record<Step, [string, string]> = {
    make: [t('qMake'), ''], model: [t('qModel'), ''], year: [t('qYear'), t('qYearSub')], gen: [t('qGen'), t('qGenSub')], engine: [t('qEngine'), t('qEngineSub')], trans: [t('qGearbox'), t('qGearboxSub')],
  };
  const years = (y: string) => (y.endsWith('–') ? `${y.slice(0, -1)} – ${t('now')}` : y.replace('–', ' – '));
  const gearTitle = (tr: string) => {
    const type = tr.split(' ')[0];
    return type === 'MT' ? t('manual') : type === 'AT' ? t('auto') : type ? `${t('auto')} (${type})` : t('auto');
  };
  const n = all.filter(v => v.make === picks.make);
  const qNo = STEPS.slice(0, at === -1 ? STEPS.length : at).filter(st => !auto[st]).length + 1;
  const fitCount = car ? catalog!.products.filter(p => p.vehicles.includes(car.id)).length : 0;

  return (
    <View style={{ flex: 1, backgroundColor: C.paper }}>
      <View style={[s.top, { paddingTop: insets.top + 6 }]}>
        <Press onPress={back} style={s.cb} accessibilityLabel="Back"><Icon name="back" size={20} stroke={2} /></Press>
        <View style={s.bars}>
          {STEPS.map((st, i) => <View key={st} style={[s.bar, (at === -1 || i < at) && { backgroundColor: C.red }]} />)}
        </View>
        <Press onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))} style={s.cb} accessibilityLabel="Close"><Icon name="close" size={18} stroke={2} /></Press>
      </View>

      {step ? (
        <ScrollView contentContainerStyle={{ padding: 18, paddingBottom: insets.bottom + 30 }} showsVerticalScrollIndicator={false}>
          <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 10 }}>
            <Text style={head(40, C.red, 0)}>Q{qNo}</Text>
            <Text style={head(13, C.sub, 1.2)}>{t('qOf', { n: qNo })}</Text>
            {lookup ? null : <Text style={jp(10.5)}>{JP.myCar}</Text>}
          </View>
          <Text style={[head(30, C.ink, 0.3), { marginTop: 4, lineHeight: 32 }]}>{Q[step][0]}</Text>
          {Q[step][1] ? <Text style={s.hint}>{Q[step][1]}</Text> : null}
          {picks.make ? <Text style={[head(13, C.sub, 1), { marginTop: 10 }]}>{[picks.make, picks.model, picks.year, picks.engine?.split('|')[0]].filter(Boolean).join('  ›  ')}</Text> : null}

          <View style={[s.grid, (step === 'make' || step === 'model' || step === 'year') && s.grid2]}>
            {options.map(k => {
              const ex = step === 'year' ? left[0] : left.find(v => keyOf(v, step) === k)!;
              let title = k, sub = '';
              if (step === 'make') { const m = new Set(all.filter(v => v.make === k).map(v => v.model)).size; sub = m === 1 ? t('nModel') : t('nModels', { n: m }); }
              if (step === 'model') { const ys = n.filter(v => v.model === k).map(v => v.years); sub = `${ys[0]?.split('–')[0]} – ${ys.some(y => y.endsWith('–')) ? t('now') : ys[ys.length - 1]?.split('–')[1]}`; }
              if (step === 'year') sub = '';
              if (step === 'gen') { title = ex.gen || years(ex.years); sub = years(ex.years); }
              if (step === 'engine') { title = ex.engine || '—'; sub = ex.cc ? `${ex.cc.toLocaleString('en-MY')} cc` : ''; }
              if (step === 'trans') { title = gearTitle(k); sub = k; }
              return (
                <Press key={k} onPress={() => pick(k)} style={[s.opt, (step === 'make' || step === 'model') && s.opt2, step === 'year' && s.opt3]} accessibilityRole="button">
                  <View style={{ flex: 1 }}>
                    <Text style={head(step === 'make' || step === 'model' || step === 'year' ? 18 : 23, C.ink, 0.4)} numberOfLines={2} adjustsFontSizeToFit minimumFontScale={0.8}>{title}</Text>
                    {sub ? <Text style={s.sub} numberOfLines={2}>{sub}</Text> : null}
                  </View>
                  {step === 'year' ? null : <Icon name="chevR" size={18} color={C.faint} stroke={2} />}
                </Press>
              );
            })}
          </View>
        </ScrollView>
      ) : car ? (
        <ScrollView contentContainerStyle={{ padding: 18, paddingBottom: insets.bottom + 30, alignItems: 'center' }}>
          {lookup ? null : <Hanko size={86} text={JP.registered} label="MY CAR" />}
          <Text style={[head(14, C.sub, 1.4), { marginTop: 16 }]}>{lookup ? t('partsForCar') : t('quizDone')}</Text>
          <Text style={[head(15, C.sub, 1.2), { marginTop: 14 }]}>{car.make}</Text>
          <Text style={[head(36, C.ink, 0.3), { textAlign: 'center', lineHeight: 38 }]}>{carName(car)}</Text>
          <Text style={[s.sub, { textAlign: 'center' }]}>{[picks.year, carSpec(car)].filter(Boolean).join(' · ')}</Text>
          {lookup ? <View style={{ height: 16 }} /> : <View style={{ marginVertical: 18 }}><CarArt width={240} /></View>}
          {lookup ? (
            <View style={{ alignSelf: 'stretch', flexDirection: 'row', flexWrap: 'wrap', gap: 10, justifyContent: 'center' }}>
              {fitCount ? catalog!.products.filter(p => p.vehicles.includes(car.id)).map(p => <ProductCard key={p.id} p={p} width={165} />) : <Text style={[s.hint, { textAlign: 'center' }]}>{t('noPartsYet')}</Text>}
            </View>
          ) : fitCount ? null : (
            <Text style={[s.hint, { textAlign: 'center', maxWidth: 420 }]}>
              {t('noPartsYet')}{wa ? <Text style={{ color: C.red }} onPress={() => Linking.openURL(`https://wa.me/${wa}?text=${encodeURIComponent(`${car.make} ${carName(car)} ${picks.year || ''}`)}`)}>{'  '}WhatsApp ›</Text> : null}
            </Text>
          )}
          {/* one prominent action (the most likely one), one secondary of the same size: buttons.md › Style */}
          <View style={s.actions}>
            {!lookup && fitCount
              ? <Press onPress={() => { tap(); setPartsFilter({ cat: 'all', brand: '' }); router.dismissTo ? router.dismissTo('/parts') : router.replace('/parts'); }} style={[s.btn, s.btnMain]} accessibilityRole="button"><Text style={s.btnMainT}>{t('seeParts', { n: fitCount })}</Text></Press>
              : <Press onPress={close} style={[s.btn, s.btnMain]} accessibilityRole="button"><Text style={s.btnMainT}>{t('done')}</Text></Press>}
            <Press onPress={restart} style={[s.btn, s.btnSub]} accessibilityRole="button"><Text style={s.btnSubT}>{t('startAgain')}</Text></Press>
          </View>
        </ScrollView>
      ) : null}
    </View>
  );
}

const s = StyleSheet.create({
  top: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 16, paddingBottom: 8 },
  cb: { width: 44, height: 44, borderRadius: 22, backgroundColor: C.card, borderWidth: 1, borderColor: C.line, alignItems: 'center', justifyContent: 'center' },
  bars: { flex: 1, flexDirection: 'row', gap: 5 },
  bar: { flex: 1, height: 5, backgroundColor: C.line, transform: sk('-20deg') },
  hint: { fontSize: 13.5, color: C.sub, marginTop: 6, lineHeight: 19 },
  grid: { marginTop: 18, gap: 10 },
  grid2: { flexDirection: 'row', flexWrap: 'wrap' },
  opt: { flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: C.card, borderWidth: 1, borderColor: C.line, borderRadius: 16, paddingHorizontal: 16, paddingVertical: 16 },
  opt2: { width: '48.5%', minHeight: 78 },
  opt3: { width: '31%', minHeight: 60, justifyContent: 'center', paddingHorizontal: 12 },
  sub: { fontSize: 12.5, color: C.sub, marginTop: 3 },
  actions: { alignSelf: 'stretch', alignItems: 'center', gap: 10, marginTop: 22 },
  btn: { width: '100%', maxWidth: 420, height: 50, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  btnMain: { backgroundColor: C.red },
  btnMainT: { color: '#fff', fontSize: 17, fontWeight: '600' },
  btnSub: { backgroundColor: C.line },
  btnSubT: { color: C.ink, fontSize: 17, fontWeight: '600' },
});
