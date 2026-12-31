import React, { useState } from 'react';
import { Platform, ScrollView, useWindowDimensions, View } from 'react-native';
import { router } from 'expo-router';
import { ActionBar } from '../../../components/ActionBar';
import { NeedsCatalog, Page } from '../../../components/Page';
import { ProductCard } from '../../../components/ProductCard';
import { QuickRow } from '../../../components/QuickRow';
import { SearchLink } from '../../../components/SearchLink';
import { Chip, Empty, Group, rail, Row } from '../../../components/UI';
import { tap } from '../../../lib/feel';
import { useApp } from '../../../lib/store';
import { S, useTheme } from '../../../lib/theme';

export default function Parts() {
  const { t, reload } = useApp();
  return <NeedsCatalog title={t('tParts')} large tab onRefresh={reload}><Inner /></NeedsCatalog>;
}

const STEP = 40; // products drawn at first and each time the end of the page comes near

function Inner() {
  const T = useTheme(), { catalog, t, lang, partsFilter, setPartsFilter, carId, fitsCar, carLabel, biz, cart, reload } = useApp();
  const { width } = useWindowDimensions();
  // workshops and parts shops order from a list (side and quantity in the row); others see the picture grid
  const [mode, setMode] = useState<'list' | 'grid'>(biz ? 'list' : 'grid');
  const [onlyFits, setOnlyFits] = useState(true), [n, setN] = useState(STEP);
  const c = catalog!, { cat, brand } = partsFilter;
  const count = cart.reduce((a, l) => a + l.qty, 0);
  const total = cart.reduce((a, l) => { const p = c.products.find(x => x.id === l.id); return a + (p ? p.price * (l.side === 'LR' ? 2 : 1) * l.qty : 0); }, 0);
  const list = c.products.filter(p => (cat === 'all' || p.category === cat) && (!brand || p.brand === brand) && (!carId || !onlyFits || fitsCar(p)));
  const shown = list.slice(0, n), cols = T.big ? 1 : Math.min(width, Platform.OS === 'web' ? 680 : width) >= 600 ? 3 : 2;
  const filter = (f: { cat: string; brand: string }) => { setN(STEP); setPartsFilter(f); };
  return (
    <Page title={t('tParts')} large tab onRefresh={reload} onEnd={n < list.length ? () => setN(x => x + STEP) : undefined}
      actions={[{ icon: mode === 'list' ? 'grid' : 'list', label: t(mode === 'list' ? 'gridView' : 'listView'), onPress: () => { tap(); setMode(mode === 'list' ? 'grid' : 'list'); } }]}
      bar={count ? <ActionBar note={t(count === 1 ? 'item1' : 'items', { n: count })} sen={total} label={t('viewCart')} onPress={() => router.navigate('/cart')} /> : undefined}>
      <SearchLink />
      {c.brands.length > 1 ? (
        <ScrollView {...rail} style={[rail.style, { marginTop: S.l }]} contentContainerStyle={[rail.contentContainerStyle, { gap: S.s }]}>
          <Chip label={t('allBrands')} on={!brand} onPress={() => filter({ cat, brand: '' })} />
          {c.brands.map(b => <Chip key={b} label={b} on={brand === b} onPress={() => filter({ cat, brand: b })} />)}
        </ScrollView>
      ) : null}
      <ScrollView {...rail} style={[rail.style, { marginTop: S.l }]} contentContainerStyle={[rail.contentContainerStyle, { gap: S.s }]}>
        <Chip label={t('all')} on={cat === 'all'} onPress={() => filter({ cat: 'all', brand })} />
        {c.categories.map(x => <Chip key={x.key} label={(lang === 'zh' ? x.name_zh : lang === 'ms' ? x.name_ms : x.name_en) || x.name_en} on={cat === x.key} onPress={() => filter({ cat: x.key, brand })} />)}
      </ScrollView>
      {carId ? <Group style={{ marginTop: S.l }}><Row title={t('onlyFits')} sub={carLabel} check={onlyFits} onPress={() => { tap(); setOnlyFits(!onlyFits); }} /></Group> : null}

      {!list.length ? <Empty icon="search" title={t('noMatch')} action={t('allParts')} onAction={() => { setOnlyFits(false); filter({ cat: 'all', brand: '' }); }} /> : mode === 'list' ? (
        <Group style={{ marginTop: S.l }}>{shown.map(p => <QuickRow key={p.id} p={p} inset={T.big ? S.l : S.l + 76 + S.m} />)}</Group>
      ) : (
        <View style={{ gap: S.m, marginTop: S.l }}>
          {Array.from({ length: Math.ceil(shown.length / cols) }, (_, r) => (
            <View key={r} style={{ flexDirection: 'row', gap: S.m }}>
              {Array.from({ length: cols }, (_x, i) => { const p = shown[r * cols + i]; return p ? <ProductCard key={p.id} p={p} /> : <View key={`x${i}`} style={{ flex: 1 }} />; })}
            </View>
          ))}
        </View>
      )}
    </Page>
  );
}
