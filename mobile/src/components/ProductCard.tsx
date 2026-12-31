// Product card: one surface with the photo on top. The button adds a set and then shows how many are in the cart.
import React from 'react';
import { View } from 'react-native';
import { Image } from 'expo-image';
import type { Product } from '../lib/api';
import { thud } from '../lib/feel';
import { rm } from '../lib/format';
import { useApp } from '../lib/store';
import { R, round, S, useTheme } from '../lib/theme';
import { Hanko } from './Brand';
import { Icon } from './Icon';
import { ProductLink } from './ProductLink';
import { Money, Txt } from './Txt';
import { Press, Tag } from './UI';

export function ProductCard({ p, width }: { p: Product; width?: number }) {
  const T = useTheme(), { name, fitsCar, carId, addLine, cart, t } = useApp();
  const fits = !!carId && fitsCar(p), n = cart.reduce((a, l) => a + (l.id === p.id ? l.qty : 0), 0), off = p.price < p.retail_price;
  const add = () => { thud(); addLine({ id: p.id, side: p.sided ? 'LR' : '', qty: 1 }); };
  return (
    <View style={[round(R.tile), { backgroundColor: T.C.cell }, width ? { width: T.big ? width * 1.5 : width } : { flex: 1 }, T.contrast && { borderWidth: 1, borderColor: T.C.edge }]}>
      <ProductLink p={p} onAdd={add} label={[name(p), p.sku, rm(p.price)].join(', ')} style={{ flex: 1 }}>
        <View style={[round(R.tile), { height: 140, backgroundColor: T.C.photo, alignItems: 'center', justifyContent: 'center', overflow: 'hidden', borderBottomLeftRadius: 0, borderBottomRightRadius: 0 }]}>
          <Image source={{ uri: p.image_url }} style={{ width: '82%', height: '86%' }} contentFit="contain" transition={T.still ? 0 : 150} />
          {fits ? <View style={{ position: 'absolute', top: 8, left: 8 }}><Hanko size={34} /></View> : null}
          {carId && !fits ? <View style={{ position: 'absolute', left: 8, bottom: 8 }}><Tag label={t('notListed', { car: '' }).trim()} /></View> : null}
        </View>
        <View style={{ flex: 1, padding: S.m, paddingTop: 10, gap: 2 }}>
          <Txt s="footnote" c="label2" lines={1}>{p.brand}{p.line ? ` ${p.line}` : ''}</Txt>
          <Txt s="subhead" w="600" lines={4}>{name(p)}</Txt>
          <View style={{ flex: 1, minHeight: S.s }} />
          <View style={{ minHeight: 40, justifyContent: 'center', paddingRight: 46 }}>
            <Money sen={p.price} />
            {off ? <Txt s="footnote" c="label2" num style={{ textDecorationLine: 'line-through' }}>{rm(p.retail_price)}</Txt> : null}
          </View>
        </View>
      </ProductLink>
      <Press onPress={add} accessibilityLabel={`${t('addToCart')}: ${name(p)}${n ? `, ${t('inCart')}: ${n}` : ''}`} hitSlop={6} style={[round(R.full), { position: 'absolute', right: S.m, bottom: S.m, minWidth: 40, height: 40, paddingHorizontal: n ? 8 : 0, alignItems: 'center', justifyContent: 'center', backgroundColor: n ? T.C.accentFill : T.C.fill }, T.contrast && { borderWidth: 1, borderColor: T.C.edge }]}>
        {n ? <Txt s="headline" num color="#FFFFFF" maxFontSizeMultiplier={1.3}>{n}</Txt> : <Icon name="plus" size={20} w="semibold" fixed />}
      </Press>
    </View>
  );
}
