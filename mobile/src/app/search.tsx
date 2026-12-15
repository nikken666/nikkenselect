import React, { useMemo, useState } from 'react';
import { FlatList, StyleSheet, Text, TextInput, View } from 'react-native';
import { router } from 'expo-router';
import { Image } from 'expo-image';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useApp } from '../lib/store';
import { C, head } from '../lib/theme';
import { Icon } from '../components/Icon';
import { Hanko } from '../components/Brand';
import { Money, Press } from '../components/UI';
import { NeedsCatalog } from '../components/Screen';

export default function Search() {
  return <NeedsCatalog><SearchInner /></NeedsCatalog>;
}

function SearchInner() {
  const { catalog, t, name, carId, fitsCar } = useApp();
  const insets = useSafeAreaInsets();
  const [q, setQ] = useState('');
  const c = catalog!;
  // part numbers and OEM numbers match without dashes, spaces, dots or case: 48510-0D370 = 485100d370 = 48510 0D370
  const code = (v: string) => v.toUpperCase().replace(/[^A-Z0-9]/g, '');
  const results = useMemo(() => {
    const words = q.toLowerCase().split(/\s+/).filter(Boolean);
    if (!words.length) return [];
    const k = code(q);
    const out: { p: (typeof c.products)[number]; hit: string; rank: number }[] = [];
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
    <View style={{ flex: 1, backgroundColor: C.paper, paddingTop: insets.top + 6 }}>
      <View style={s.bar}>
        <View style={s.field}>
          <Icon name="search" size={19} color={C.sub} />
          <TextInput autoFocus autoCapitalize="none" value={q} onChangeText={setQ} placeholder={t('searchPh')} placeholderTextColor={C.faint} style={s.input} returnKeyType="search" autoCorrect={false} />
          {q ? <Press onPress={() => setQ('')} hitSlop={8}><Icon name="close" size={16} color={C.sub} stroke={2} /></Press> : null}
        </View>
        <Press onPress={() => router.back()} hitSlop={8}><Text style={head(15, C.red, 1)}>{t('cancel')}</Text></Press>
      </View>
      {q ? <Text style={[head(12.5, C.sub, 1), { marginHorizontal: 18, marginTop: 10 }]}>{t('results', { n: results.length })}</Text> : null}
      <FlatList
        data={results}
        keyExtractor={r => String(r.p.id)}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ padding: 16, gap: 10, paddingBottom: insets.bottom + 24 }}
        ListEmptyComponent={q ? <Text style={{ color: C.sub, textAlign: 'center', padding: 24 }}>{t('noResults')}</Text> : undefined}
        renderItem={({ item: { p, hit } }) => (
          <Press onPress={() => router.replace(`/product/${p.id}`)} style={s.row}>
            <View style={s.th}><Image source={{ uri: p.image_url }} style={{ width: 52, height: 56, transform: [{ rotate: '-6deg' }] }} contentFit="contain" /></View>
            <View style={{ flex: 1, minWidth: 0 }}>
              <Text style={head(11.5, C.red, 1)}>{p.brand}{p.line ? ` ${p.line}` : ''} · {p.sku}</Text>
              <Text style={{ fontSize: 14, fontWeight: '600', color: C.ink, marginTop: 3 }} numberOfLines={2}>{name(p)}</Text>
              {hit ? <Text style={{ fontSize: 12.5, color: C.ok, marginTop: 2, fontWeight: '600' }}>{t('oemNo')} {hit}</Text> : null}
              <View style={{ marginTop: 4 }}><Money sen={p.price} size={19} /></View>
            </View>
            {carId && fitsCar(p) ? <Hanko size={34} /> : null}
          </Press>
        )}
      />
    </View>
  );
}

const s = StyleSheet.create({
  bar: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 16 },
  field: { flex: 1, height: 46, borderRadius: 14, backgroundColor: C.card, borderWidth: 1, borderColor: C.line, flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 14 },
  input: { flex: 1, fontSize: 15, color: C.ink, height: 44 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: C.card, borderRadius: 16, borderWidth: 1, borderColor: C.line, padding: 10 },
  th: { width: 64, height: 64, borderRadius: 12, backgroundColor: C.tile, alignItems: 'center', justifyContent: 'center' },
});
