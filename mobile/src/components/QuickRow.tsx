// Quick order row for workshops and parts shops: pick the side and set the quantity right in the list.
import React, { useState } from 'react';
import { useWindowDimensions, View } from 'react-native';
import { Image } from 'expo-image';
import { router } from 'expo-router';
import type { Product } from '../lib/api';
import { thud } from '../lib/feel';
import { useApp } from '../lib/store';
import { R, round, S, useTheme } from '../lib/theme';
import { Segmented } from './Segmented';
import { Money, Txt } from './Txt';
import { Button, Press, Stepper } from './UI';

export function QuickRow({ p }: { p: Product; inset?: number }) {
  const T = useTheme(), { t, name, cart, setLine } = useApp(), narrow = useWindowDimensions().width < 360;
  const [side, setSide] = useState<'L' | 'R' | 'LR'>('LR');
  const sd = p.sided ? side : '', pair = p.sided && side === 'LR';
  const qty = cart.find(l => l.id === p.id && l.side === sd)?.qty || 0;
  const open = () => router.push(`/product/${p.id}`);
  return (
    <View style={{ flexDirection: T.big ? 'column' : 'row', gap: S.m, padding: S.l }}>
      <Press onPress={open} accessible={false} tabIndex={-1} style={[round(R.inner), { width: 76, height: 76, backgroundColor: T.C.photoIn, alignItems: 'center', justifyContent: 'center' }]}>
        <Image source={{ uri: p.image_url }} style={{ width: '88%', height: '88%' }} contentFit="contain" />
      </Press>
      <View style={{ flex: 1, gap: S.m }}>
        <Press onPress={open} accessibilityLabel={`${name(p)}, ${p.sku}`}>
          <Txt s="headline" lines={2}>{name(p)}</Txt>
          <Txt s="footnote" c="label2">{p.sku}</Txt>
        </Press>
        {p.sided ? <Segmented value={side} onChange={setSide} label={t('side')} options={[{ value: 'L', label: t('left') }, { value: 'R', label: t('right') }, { value: 'LR', label: 'L+R' }]} /> : null}
        <View style={{ flexDirection: 'row', flexWrap: T.big || narrow ? 'wrap' : 'nowrap', alignItems: 'center', justifyContent: 'space-between', gap: S.s, minHeight: 40 }}>
          {/* the unit stands beside the price, or below it when there is no room */}
          <View style={{ flexShrink: 1, flexDirection: 'row', flexWrap: 'wrap', alignItems: 'baseline', columnGap: S.xs }}>
            <Money sen={p.price * (pair ? 2 : 1)} />
            <Txt s="footnote" c="label2">{t(pair ? 'perPair' : 'perPiece')}</Txt>
          </View>
          {qty ? <Stepper min={0} value={qty} name={name(p)} onChange={q => { setLine(p.id, sd, q); }} />
            : <Button small kind="gray" icon="plus" label={t('addShort')} a11y={`${t('addToCart')}: ${name(p)}`} onPress={() => { thud(); setLine(p.id, sd, 1); }} />}
        </View>
      </View>
    </View>
  );
}
