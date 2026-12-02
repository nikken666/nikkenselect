import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Image } from 'expo-image';
import { router } from 'expo-router';
import { Product } from '../lib/api';
import { useApp } from '../lib/store';
import { C, head, APPLE } from '../lib/theme';
import { Hanko } from './Brand';
import { Icon } from './Icon';
import { Money, Press, thud } from './UI';

/** Product card (A's white card + hanko when it fits the saved car; B's italic price and red add button). */
export function ProductCard({ p, width }: { p: Product; width?: number }) {
  const { name, fitsCar, carId, addLine, t } = useApp();
  const fits = !!carId && fitsCar(p);
  return (
    <Press onPress={() => router.push(`/product/${p.id}`)} style={[s.card, width ? { width } : { flex: 1 }]} accessibilityLabel={name(p)}>
      <View style={s.img}>
        <Image source={{ uri: p.image_url }} style={{ width: '82%', height: '88%', transform: [{ rotate: '-6deg' }] }} contentFit="contain" transition={150} />
        {fits ? <View style={{ position: 'absolute', top: 7, left: 7 }}><Hanko size={32} /></View> : null}
        {carId && !fits ? <View style={s.nofit}><Text style={head(10.5, C.sub, 0.8)}>{t('notListed', { car: '' }).trim()}</Text></View> : null}
      </View>
      <Text style={[head(11.5, APPLE ? C.sub : C.red, 1), { marginTop: 10 }]} numberOfLines={1}>{p.brand}{p.line ? ` ${p.line}` : ''}</Text>
      <Text style={s.name} numberOfLines={2}>{name(p)}</Text>
      <View style={s.row}>
        <View style={{ flexShrink: 1 }}>
          <Money sen={p.price} />
          {p.price < p.retail_price ? <Text style={{ fontSize: 11, color: C.faint, textDecorationLine: 'line-through' }} numberOfLines={1}>RM {(p.retail_price / 100).toLocaleString('en-MY')}</Text> : null}
        </View>
        <Press hitSlop={8} accessibilityLabel={t('addToCart')} onPress={() => { thud(); addLine({ id: p.id, side: p.sided ? 'LR' : '', qty: 1 }); }} style={s.add}>
          <Icon name="plus" size={16} color="#fff" stroke={2.4} />
        </Press>
      </View>
    </Press>
  );
}

const s = StyleSheet.create({
  card: { backgroundColor: C.card, borderRadius: 16, borderWidth: 1, borderColor: C.line, padding: 8, paddingBottom: 10 },
  img: { height: 122, borderRadius: 11, backgroundColor: C.tile, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  nofit: { position: 'absolute', left: 6, bottom: 6, backgroundColor: 'rgba(255,255,255,0.85)', paddingHorizontal: 6, paddingVertical: 3, borderRadius: 5 },
  name: { fontSize: 13, fontWeight: '600', color: C.ink, marginTop: 4, height: 34, lineHeight: 17 },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 6 },
  add: { width: 30, height: 30, borderRadius: 8, backgroundColor: C.red, alignItems: 'center', justifyContent: 'center' },
});
