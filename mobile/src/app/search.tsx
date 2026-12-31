import React, { useMemo, useState } from 'react';
import { View } from 'react-native';
import { Image } from 'expo-image';
import { router } from 'expo-router';
import { Hanko } from '../components/Brand';
import { NeedsCatalog, Page } from '../components/Page';
import { Money, Txt } from '../components/Txt';
import { Empty, Group, Press } from '../components/UI';
import type { Product } from '../lib/api';
import { useApp } from '../lib/store';
import { R, round, S, useTheme } from '../lib/theme';

export default function Search() {
  const { t } = useApp();
  return <NeedsCatalog title={t('search')}><Inner /></NeedsCatalog>;
}

function Result({ p, hit }: { p: Product; hit: string; inset?: number }) {
  const T = useTheme(), { t, name, carId, fitsCar } = useApp();
  return (
    <Press onPress={() => router.push(`/product/${p.id}`)} style={{ flexDirection: 'row', alignItems: 'center', gap: S.m, paddingHorizontal: S.l, paddingVertical: S.m }}>
      <View style={[round(R.inner), { width: 64, height: 64, backgroundColor: T.C.photoIn, alignItems: 'center', justifyContent: 'center' }]}><Image source={{ uri: p.image_url }} style={{ width: '88%', height: '88%' }} contentFit="contain" /></View>
      <View style={{ flex: 1 }}>
        <Txt s="footnote" c="label2">{p.brand}{p.line ? ` ${p.line}` : ''} · {p.sku}</Txt>
        <Txt s="headline" lines={2}>{name(p)}</Txt>
        {hit ? <Txt s="footnote" w="600" c="ok" num>{t('oemNo')} {hit}</Txt> : null}
        <Money sen={p.price} s="subhead" />
      </View>
      {carId && fitsCar(p) ? <Hanko size={34} /> : null}
    </Press>
  );
}

function Inner() {
  const { catalog, t } = useApp(), c = catalog!;
  const [q, setQ] = useState('');
  const results = useMemo(() => {
    // part numbers and OEM numbers match without dashes, spaces, dots or case: 48510-0D370 = 485100d370 = 48510 0D370
    const code = (v: string) => v.toUpperCase().replace(/[^A-Z0-9]/g, '');
    const words = q.toLowerCase().split(/\s+/).filter(Boolean), k = code(q);
    if (!words.length) return [];
    const out: { p: Product; hit: string; rank: number }[] = [];
    for (const p of c.products) {
      const oem = p.oem || [];
      const exact = k.length >= 3 && (code(p.sku) === k || oem.some(o => code(o) === k));
      const part = !exact && k.length >= 4 ? oem.find(o => code(o).includes(k)) || (code(p.sku).includes(k) ? p.sku : '') : '';
      if (exact || part) { out.push({ p, hit: exact ? oem.find(o => code(o) === k) || '' : part === p.sku ? '' : part, rank: exact ? 0 : 1 }); continue; }
      const cars = c.vehicles.filter(v => p.vehicles.includes(v.id)).map(v => `${v.make} ${v.model}`).join(' ');
      const hay = `${p.sku} ${p.brand} ${p.line} ${p.name_en} ${p.name_zh} ${p.name_ms} ${p.category} ${cars} ${oem.join(' ')}`.toLowerCase();
      if (words.every(w => hay.includes(w))) out.push({ p, hit: '', rank: 2 });
    }
    return out.sort((a, b) => a.rank - b.rank);
  }, [q, c]);
  return (
    <Page title={t('search')} search={{ value: q, onChange: setQ, placeholder: t('searchPh') }}>
      {!q.trim() ? null : !results.length ? <Empty icon="search" title={t('noMatch')} text={t('noMatchText')} /> : (
        <Group title={t(results.length === 1 ? 'result1' : 'results', { n: results.length })} style={{ marginTop: S.s }}>{results.map(({ p, hit }) => <Result key={p.id} p={p} hit={hit} inset={S.l + 64 + S.m} />)}</Group>
      )}
    </Page>
  );
}
