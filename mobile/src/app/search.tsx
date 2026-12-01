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
  const results = useMemo(() => {
    const words = q.toLowerCase().split(/\s+/).filter(Boolean);
    if (!words.length) return [];
    return c.products.filter(p => {
      const cars = c.vehicles.filter(v => p.vehicles.includes(v.id)).map(v => `${v.make} ${v.model}`).join(' ');
      const hay = `${p.sku} ${p.brand} ${p.line} ${p.name_en} ${p.name_zh} ${p.name_ms} ${p.category} ${cars}`.toLowerCase();
      return words.every(w => hay.includes(w));
    });
  }, [q, c]);

  return (
    <View style={{ flex: 1, backgroundColor: C.paper, paddingTop: insets.top + 6 }}>
      <View style={s.bar}>
        <View style={s.field}>
          <Icon name="search" size={19} color={C.sub} />
          <TextInput autoFocus value={q} onChangeText={setQ} placeholder={t('searchPh')} placeholderTextColor={C.faint} style={s.input} returnKeyType="search" autoCorrect={false} />
          {q ? <Press onPress={() => setQ('')} hitSlop={8}><Icon name="close" size={16} color={C.sub} stroke={2} /></Press> : null}
        </View>
        <Press onPress={() => router.back()} hitSlop={8}><Text style={head(15, C.red, 1)}>{t('cancel')}</Text></Press>
      </View>
      {q ? <Text style={[head(12.5, C.sub, 1), { marginHorizontal: 18, marginTop: 10 }]}>{t('results', { n: results.length })}</Text> : null}
      <FlatList
        data={results}
        keyExtractor={p => String(p.id)}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ padding: 16, gap: 10, paddingBottom: insets.bottom + 24 }}
        ListEmptyComponent={q ? <Text style={{ color: C.sub, textAlign: 'center', padding: 24 }}>{t('noResults')}</Text> : undefined}
        renderItem={({ item: p }) => (
          <Press onPress={() => router.replace(`/product/${p.id}`)} style={s.row}>
            <View style={s.th}><Image source={{ uri: p.image_url }} style={{ width: 52, height: 56, transform: [{ rotate: '-6deg' }] }} contentFit="contain" /></View>
            <View style={{ flex: 1, minWidth: 0 }}>
              <Text style={head(11.5, C.red, 1)}>{p.brand}{p.line ? ` ${p.line}` : ''} · {p.sku}</Text>
              <Text style={{ fontSize: 14, fontWeight: '600', color: C.ink, marginTop: 3 }} numberOfLines={2}>{name(p)}</Text>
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
