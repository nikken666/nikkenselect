// Find a car with a few questions, one per page: make → model → year → version → engine → gearbox.
// Every answer opens a new page, so "back" (button or swipe) returns to the previous question. The page address holds the
// answers given so far; a question with only one possible answer is answered automatically.
import React, { useEffect } from 'react';
import { Linking, View } from 'react-native';
import { Redirect, router, useLocalSearchParams } from 'expo-router';
import { CarArt, Hanko } from '../components/Brand';
import { NeedsCatalog, Page } from '../components/Page';
import { ProductCard } from '../components/ProductCard';
import { Txt } from '../components/Txt';
import { Button, Group, Press, Row } from '../components/UI';
import { carName, carSpec, type Vehicle } from '../lib/api';
import { success, tap } from '../lib/feel';
import { CAR_PICKER } from '../lib/features';
import { yearSpan } from '../lib/format';
import { JP } from '../lib/jp';
import { useApp } from '../lib/store';
import { R, round, S, useTheme } from '../lib/theme';

type Step = 'make' | 'model' | 'year' | 'gen' | 'engine' | 'trans';
type Picks = Partial<Record<Step, string>>;
const STEPS: Step[] = ['make', 'model', 'year', 'gen', 'engine', 'trans'];
const NOW = new Date().getFullYear();
const span = (v: Vehicle) => { const [a, b] = v.years.split('–'); return [+a || 0, b ? +b : NOW]; };
const keyOf = (v: Vehicle, st: Step) =>
  st === 'year' ? '' : st === 'make' ? v.make : st === 'model' ? v.model : st === 'gen' ? `${v.years}|${v.gen || ''}` : st === 'engine' ? `${v.engine || ''}|${v.cc || 0}` : v.trans || '';

function optionsOf(cars: Vehicle[], st: Step) {
  if (st !== 'year') return [...new Set(cars.map(v => keyOf(v, st)))];
  const ys = new Set<number>();
  cars.forEach(v => { const [a, b] = span(v); for (let y = a; y <= b; y++) ys.add(y); });
  return [...ys].sort((a, b) => b - a).map(String);
}
/** The first question that is still open after the given answers, or the car. */
function solve(all: Vehicle[], given: Picks) {
  const picks: Picks = { ...given };
  let left = all, asked = 0;
  for (const st of STEPS) {
    if (picks[st] === undefined) {
      const options = optionsOf(left, st);
      if (options.length !== 1) return { picks, left, step: st, options, asked };
      picks[st] = options[0];
    } else asked++;
    left = left.filter(v => { if (st !== 'year') return keyOf(v, st) === picks[st]; const [a, b] = span(v); return +picks.year! >= a && +picks.year! <= b; });
  }
  return { picks, left, step: null, options: [], asked };
}

export default function AddCar() {
  const { t } = useApp(), lookup = useLocalSearchParams<{ mode?: string }>().mode === 'lookup';
  if (!lookup && !CAR_PICKER) return <Redirect href="/" />; // customers: car picker switched off for now
  return <NeedsCatalog title={t(lookup ? 'tCars' : 'addCar')}><Quiz lookup={lookup} /></NeedsCatalog>;
}

function Quiz({ lookup }: { lookup: boolean }) {
  const T = useTheme(), { catalog, t, setCarId, setPartsFilter } = useApp();
  const params = useLocalSearchParams<Record<Step, string>>(), c = catalog!, all = c.vehicles;
  const given = Object.fromEntries(STEPS.filter(st => params[st] !== undefined).map(st => [st, String(params[st])])) as Picks;
  const { picks, left, step, options, asked } = solve(all, given);
  const car = step ? null : left[0];
  useEffect(() => { if (car) { success(); if (!lookup) setCarId(car.id, picks.year ? +picks.year : null); } }, [car?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  const pick = (k: string) => { tap(); router.push({ pathname: '/add-car', params: { ...(lookup ? { mode: 'lookup' } : {}), ...given, [step!]: k } }); };
  const restart = () => { if (asked && router.canDismiss()) router.dismiss(asked); else router.replace(lookup ? '/add-car?mode=lookup' : '/add-car'); };
  const leave = () => router.dismissTo(lookup ? '/garage' : '/');
  const actions = asked ? [{ icon: 'close' as const, label: t('close'), onPress: leave }] : [];
  const title = [picks.make, picks.model].filter(Boolean).join(' ') || t(lookup ? 'tCars' : 'addCar');

  if (!step) {
    if (!car) return <Page title={title}><Txt c="label2" center style={{ paddingVertical: 48 }}>{t('noPartsYet')}</Txt><Button label={t('startAgain')} onPress={restart} /></Page>;
    const parts = c.products.filter(p => p.vehicles.includes(car.id)), wa = (c.whatsapp || '').replace(/\D/g, ''), cols = T.big ? 1 : 2;
    return (
      <Page title={title} actions={actions}>
        <View style={{ alignItems: 'center', gap: S.xs, paddingBottom: S.l }}>
          {lookup ? null : <Hanko size={82} text={JP.registered} label="MY CAR" />}
          <Txt s="subhead" c="label2" center>{t(lookup ? 'partsForCar' : 'quizDone')}</Txt>
          <Txt s="title1" h center>{`${car.make} ${carName(car)}`.replace(/-/g, '\u2011')}</Txt>
          <Txt s="subhead" c="label2" center>{[picks.year, carSpec(car)].filter(Boolean).join(' · ')}</Txt>
        </View>
        {lookup && parts.length ? (
          <View style={{ gap: S.m }}>
            {Array.from({ length: Math.ceil(parts.length / cols) }, (_, r) => <View key={r} style={{ flexDirection: 'row', gap: S.m }}>{Array.from({ length: cols }, (_x, i) => { const p = parts[r * cols + i]; return p ? <ProductCard key={p.id} p={p} /> : <View key={`x${i}`} style={{ flex: 1 }} />; })}</View>)}
          </View>
        ) : lookup ? null : <View style={{ alignItems: 'center', paddingVertical: S.l }}><CarArt width={240} /></View>}
        {parts.length ? null : <>
          <Txt c="label2" center style={{ marginVertical: S.l }}>{t('noPartsYet')}</Txt>
          {wa ? <Button kind="gray" icon="chat" label="WhatsApp" onPress={() => Linking.openURL(`https://wa.me/${wa}?text=${encodeURIComponent(`${car.make} ${carName(car)} ${picks.year || ''}`)}`).catch(() => {})} /> : null}
        </>}
        <View style={{ gap: S.m, marginTop: S.xxl }}>
          {!lookup && parts.length ? <Button label={t('seeParts', { n: parts.length })} onPress={() => { setPartsFilter({ cat: 'all', brand: '' }); router.dismissTo('/parts'); }} /> : <Button label={t('done')} onPress={leave} />}
          <Button kind="gray" label={t('startAgain')} onPress={restart} />
        </View>
      </Page>
    );
  }

  const Q: Record<Step, [string, string]> = {
    make: [t('qMake'), ''], model: [t('qModel'), ''], year: [t('qYear'), t('qYearSub')], gen: [t('qGen'), t('qGenSub')], engine: [t('qEngine'), t('qEngineSub')], trans: [t('qGearbox'), t('qGearboxSub')],
  };
  const years = (y: string) => yearSpan(y, t('now'));
  const gear = (tr: string) => { const type = tr.split(' ')[0]; return type === 'MT' ? t('manual') : type && type !== 'AT' ? `${t('auto')} (${type})` : t('auto'); };
  const text = (k: string): [string, string] => {
    const v = left.find(x => keyOf(x, step) === k)!;
    if (step === 'make') { const n = new Set(all.filter(x => x.make === k).map(x => x.model)).size; return [k, n === 1 ? t('nModel') : t('nModels', { n })]; }
    if (step === 'model') { const ys = left.filter(x => x.model === k).map(x => x.years); return [k, `${ys[0]?.split('–')[0]} – ${ys.some(y => y.endsWith('–')) ? t('now') : ys[ys.length - 1]?.split('–')[1]}`]; }
    if (step === 'gen') return [v.gen || years(v.years), v.gen ? years(v.years) : ''];
    if (step === 'engine') return [v.engine || '—', v.cc ? `${v.cc.toLocaleString('en-MY')} cc` : ''];
    return [gear(k), k];
  };
  const cols = T.big ? 2 : 4;
  return (
    <Page title={title} actions={actions}>
      <View style={{ paddingHorizontal: S.xs, gap: S.xs }}>
        <Txt s="subhead" c="label2">{[t('qOf', { n: asked + 1 }), picks.year, picks.engine?.split('|')[0]].filter(Boolean).join(' · ')}</Txt>
        <Txt s="title1" h>{Q[step][0]}</Txt>
        {Q[step][1] ? <Txt s="subhead" c="label2">{Q[step][1]}</Txt> : null}
      </View>
      {step === 'year' ? (
        <View style={{ gap: S.m, marginTop: S.xxl }}>
          {Array.from({ length: Math.ceil(options.length / cols) }, (_, r) => (
            <View key={r} style={{ flexDirection: 'row', gap: S.m }}>
              {Array.from({ length: cols }, (_x, i) => {
                const y = options[r * cols + i];
                return y ? <Press key={y} onPress={() => pick(y)} style={[round(R.inner), { flex: 1, minHeight: 52, paddingVertical: S.s, alignItems: 'center', justifyContent: 'center', backgroundColor: T.C.cell }, T.contrast && { borderWidth: 1, borderColor: T.C.edge }]}><Txt num w="500">{y}</Txt></Press> : <View key={`x${i}`} style={{ flex: 1 }} />;
              })}
            </View>
          ))}
        </View>
      ) : <Group>{options.map(k => { const [a, b] = text(k); return <Row key={k} title={a} sub={b || undefined} onPress={() => pick(k)} />; })}</Group>}
    </Page>
  );
}
