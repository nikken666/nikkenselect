// Quick order row for workshops and parts shops: pick the side and set the quantity right in the list.
import React, { useState } from 'react';
import { StyleSheet, Text, TextInput, View } from 'react-native';
import { router } from 'expo-router';
import { Image } from 'expo-image';
import { useApp } from '../lib/store';
import type { Product } from '../lib/api';
import { C, head } from '../lib/theme';
import { rm } from '../lib/format';
import { Icon } from './Icon';
import { Press, tap } from './UI';

export function QuickRow({ p }: { p: Product }) {
  const { t, name, cart, setLine } = useApp();
  const [side, setSide] = useState<'L' | 'R' | 'LR'>('LR');
  const sd = p.sided ? side : '';
  const qty = cart.find(l => l.id === p.id && l.side === sd)?.qty || 0;
  const [draft, setDraft] = useState<string | null>(null);
  const set = (q: number) => { tap(); setLine(p.id, sd, q); };
  const unit = p.price * (p.sided && side === 'LR' ? 2 : 1);
  return (
    <View style={s.row}>
      <Press onPress={() => router.push(`/product/${p.id}`)} style={s.th} accessibilityLabel={name(p)}>
        <Image source={{ uri: p.image_url }} style={{ width: '86%', height: '86%' }} contentFit="contain" />
      </Press>
      <View style={{ flex: 1, gap: 6 }}>
        <Press onPress={() => router.push(`/product/${p.id}`)}>
          <Text style={{ fontSize: 14.5, fontWeight: '600', color: C.ink }} numberOfLines={2}>{name(p)}</Text>
          <Text style={{ fontSize: 12, color: C.sub, marginTop: 2 }}>{p.sku}</Text>
        </Press>
        {p.sided ? (
          <View style={s.seg}>
            {(['L', 'R', 'LR'] as const).map(k => (
              <Press key={k} onPress={() => { tap(); setSide(k); }} style={[s.segB, side === k && s.segOn]} accessibilityRole="radio" accessibilityState={{ checked: side === k }}>
                <Text style={{ fontSize: 12.5, fontWeight: side === k ? '600' : '400', color: C.ink }}>{k === 'L' ? t('left') : k === 'R' ? t('right') : 'L+R'}</Text>
              </Press>
            ))}
          </View>
        ) : null}
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
          <Text style={head(17)}>{rm(unit)}<Text style={{ fontSize: 12, color: C.sub, fontWeight: '400' }}> {p.sided && side === 'LR' ? t('perPair') : t('perPiece')}</Text></Text>
          {qty === 0 ? (
            <Press onPress={() => set(1)} style={s.add} accessibilityRole="button" accessibilityLabel={`${t('addShort')} ${name(p)}`}>
              <Icon name="plus" size={16} color="#fff" stroke={2.4} /><Text style={{ color: '#fff', fontSize: 14, fontWeight: '600' }}>{t('addShort')}</Text>
            </Press>
          ) : (
            <View style={s.step}>
              <Press onPress={() => set(qty - 1)} style={s.sb} accessibilityLabel="−"><Icon name={qty === 1 ? 'close' : 'minus'} size={16} stroke={2.2} /></Press>
              <TextInput value={draft ?? String(qty)} onChangeText={v => setDraft(v.replace(/\D/g, '').slice(0, 3))} onFocus={() => setDraft(String(qty))}
                onBlur={() => { if (draft !== null) setLine(p.id, sd, +draft || 0); setDraft(null); }} onSubmitEditing={() => { if (draft !== null) setLine(p.id, sd, +draft || 0); setDraft(null); }}
                keyboardType="number-pad" returnKeyType="done" selectTextOnFocus style={s.qty} accessibilityLabel={t('qtyFor', { name: name(p) })} />
              <Press onPress={() => set(qty + 1)} style={s.sb} accessibilityLabel="+"><Icon name="plus" size={16} stroke={2.2} /></Press>
            </View>
          )}
        </View>
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  row: { flexDirection: 'row', gap: 12, padding: 12, backgroundColor: C.card, borderRadius: 16, marginHorizontal: 16 },
  th: { width: 76, height: 76, borderRadius: 12, backgroundColor: C.tile, alignItems: 'center', justifyContent: 'center' },
  seg: { flexDirection: 'row', backgroundColor: C.tile, borderRadius: 9, padding: 2, alignSelf: 'flex-start' },
  segB: { minWidth: 44, height: 30, paddingHorizontal: 8, borderRadius: 7, alignItems: 'center', justifyContent: 'center' },
  segOn: { backgroundColor: C.card },
  add: { flexDirection: 'row', alignItems: 'center', gap: 4, height: 40, paddingHorizontal: 14, borderRadius: 12, backgroundColor: C.red },
  step: { flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderColor: C.line, borderRadius: 12, height: 40, backgroundColor: C.card },
  sb: { width: 40, height: 40, alignItems: 'center', justifyContent: 'center' },
  qty: { width: 44, height: 40, textAlign: 'center', fontSize: 16, fontWeight: '600', color: C.ink, padding: 0 },
});
