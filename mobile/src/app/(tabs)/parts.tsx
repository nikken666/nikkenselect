import React, { useState } from 'react';
import { FlatList, ScrollView, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useApp } from '../../lib/store';
import { C, head, jp } from '../../lib/theme';
import { JP } from '../../lib/jp';
import { Icon } from '../../components/Icon';
import { ProductCard } from '../../components/ProductCard';
import { Chip, Press } from '../../components/UI';
import { NeedsCatalog } from '../../components/Screen';
import { QuickRow } from '../../components/QuickRow';
import { rm } from '../../lib/format';

export default function Parts() {
  return <NeedsCatalog><PartsInner /></NeedsCatalog>;
}

function PartsInner() {
  const { catalog, t, lang, partsFilter, setPartsFilter, carId, fitsCar, carLabel, biz, cart } = useApp();
  // workshops and parts shops order by list (side + quantity in the row); others see the picture grid
  const [mode, setMode] = useState<'list' | 'grid'>(biz ? 'list' : 'grid');
  const count = cart.reduce((a, l) => a + l.qty, 0);
  const total = cart.reduce((a, l) => { const p = catalog!.products.find(x => x.id === l.id); return a + (p ? p.price * (l.side === 'LR' ? 2 : 1) * l.qty : 0); }, 0);
  const insets = useSafeAreaInsets();
  const [onlyFits, setOnlyFits] = useState(true);
  const c = catalog!;
  const { cat, brand } = partsFilter;
  const list = c.products.filter(p => (cat === 'all' || p.category === cat) && (!brand || p.brand === brand) && (!carId || !onlyFits || fitsCar(p)));
  const catName = (x: (typeof c.categories)[number]) => (lang === 'zh' ? x.name_zh : lang === 'ms' ? x.name_ms : x.name_en) || x.name_en;

  return (
    <View style={{ flex: 1 }}>
    <FlatList
      key={mode}
      data={list}
      keyExtractor={p => String(p.id)}
      numColumns={mode === 'grid' ? 2 : 1}
      columnWrapperStyle={mode === 'grid' ? { gap: 10, paddingHorizontal: 16 } : undefined}
      contentContainerStyle={{ paddingTop: insets.top, paddingBottom: count ? 96 : 28, gap: 10 }}
      keyboardShouldPersistTaps="handled"
      ListHeaderComponent={
        <View style={{ gap: 12, paddingBottom: 4 }}>
          <View style={s.title}>
            <Text style={head(38)}>{t('allParts')}</Text>
            <Text style={jp(12)}>{JP.allParts}</Text>
            <View style={{ flex: 1 }} />
            <Press onPress={() => setMode(mode === 'list' ? 'grid' : 'list')} style={s.mode} accessibilityRole="button" accessibilityLabel={mode === 'list' ? t('gridView') : t('listView')}>
              <Icon name={mode === 'list' ? 'grid' : 'list'} size={20} />
            </Press>
          </View>
          <Press onPress={() => router.push('/search')} style={s.search}>
            <Icon name="search" size={19} color={C.sub} />
            <Text style={{ flex: 1, color: C.sub, fontSize: 14.5 }} numberOfLines={1}>{t('searchPh')}</Text>
          </Press>
          {c.brands.length > 1 ? (
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={s.chips}>
              <Chip label={t('allBrands')} on={!brand} onPress={() => setPartsFilter({ cat, brand: '' })} />
              {c.brands.map(b => <Chip key={b} label={b} on={brand === b} onPress={() => setPartsFilter({ cat, brand: b })} />)}
            </ScrollView>
          ) : null}
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={s.chips}>
            <Chip label={t('all')} on={cat === 'all'} onPress={() => setPartsFilter({ cat: 'all', brand })} />
            {c.categories.map(x => <Chip key={x.key} label={catName(x)} on={cat === x.key} onPress={() => setPartsFilter({ cat: x.key, brand })} />)}
          </ScrollView>
          {carId ? (
            <Press onPress={() => setOnlyFits(!onlyFits)} style={s.fitToggle} accessibilityRole="switch" accessibilityState={{ checked: onlyFits }}>
              <View style={[s.box, onlyFits && { backgroundColor: C.red, borderColor: C.red }]}>{onlyFits ? <Icon name="check" size={14} color="#fff" stroke={2.8} /> : null}</View>
              <Text style={{ fontSize: 13.5, color: C.ink }}>{t('onlyFits')} · <Text style={{ fontWeight: '600' }}>{carLabel}</Text></Text>
            </Press>
          ) : null}
        </View>
      }
      ListEmptyComponent={<Text style={{ color: C.sub, textAlign: 'center', padding: 32 }}>{t('noResults')}</Text>}
      renderItem={({ item }) => mode === 'list' ? <QuickRow p={item} /> : (
        <View style={{ flex: 1, maxWidth: '50%' }}>
          <ProductCard p={item} />
        </View>
      )}
    />
    {count ? (
      <Press onPress={() => router.navigate('/cart')} style={s.bar} accessibilityRole="button" accessibilityLabel={t('viewCart')}>
        <Icon name="bag" size={20} color="#fff" stroke={1.9} />
        <Text style={{ flex: 1, color: '#fff', fontSize: 15, fontWeight: '600' }}>{t('items', { n: count })} · {rm(total)}</Text>
        <Text style={{ color: '#fff', fontSize: 15, fontWeight: '600' }}>{t('viewCart')} →</Text>
      </Press>
    ) : null}
    </View>
  );
}

const s = StyleSheet.create({
  title: { flexDirection: 'row', alignItems: 'center', gap: 9, paddingHorizontal: 18, paddingTop: 8 },
  mode: { width: 44, height: 44, borderRadius: 22, backgroundColor: C.card, borderWidth: 1, borderColor: C.line, alignItems: 'center', justifyContent: 'center' },
  bar: { position: 'absolute', left: 16, right: 16, bottom: 12, height: 54, borderRadius: 16, backgroundColor: C.ink, flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 16 },
  search: { marginHorizontal: 16, height: 46, borderRadius: 14, backgroundColor: C.card, borderWidth: 1, borderColor: C.line, flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 14 },
  chips: { paddingHorizontal: 16, gap: 8 },
  fitToggle: { marginHorizontal: 16, flexDirection: 'row', alignItems: 'center', gap: 10 },
  box: { width: 22, height: 22, borderRadius: 6, borderWidth: 1.6, borderColor: '#C9C8C2', alignItems: 'center', justifyContent: 'center', backgroundColor: '#fff' },
});
