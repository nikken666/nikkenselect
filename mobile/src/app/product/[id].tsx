import React, { useEffect, useRef, useState } from 'react';
import { Animated, ScrollView, Share, StyleSheet, Text, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { Image } from 'expo-image';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useApp } from '../../lib/store';
import { C, head, jp, sk, APPLE } from '../../lib/theme';
import { JP } from '../../lib/jp';
import { API } from '../../lib/api';
import { Icon } from '../../components/Icon';
import { Hanko, Stripes, Vertical, Watermark } from '../../components/Brand';
import { Money, Press, Segmented, SkewButton, tap, thud } from '../../components/UI';
import { NeedsCatalog } from '../../components/Screen';
import { carName, carSpec } from '../../lib/api';

export default function ProductScreen() {
  return <NeedsCatalog><ProductInner /></NeedsCatalog>;
}

function ProductInner() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { catalog, t, lang, name, carId, carLabel, fitsCar, addLine, token } = useApp();
  const insets = useSafeAreaInsets();
  const p = catalog!.products.find(x => String(x.id) === String(id));
  const [side, setSide] = useState<'L' | 'R' | 'LR'>('LR');
  const [qty, setQty] = useState(1);
  const toast = useRef(new Animated.Value(0)).current;
  const [toastOn, setToastOn] = useState(false);
  useEffect(() => { if (!toastOn) return; Animated.timing(toast, { toValue: 1, duration: 180, useNativeDriver: true }).start(); const h = setTimeout(() => Animated.timing(toast, { toValue: 0, duration: 180, useNativeDriver: true }).start(() => setToastOn(false)), 2200); return () => clearTimeout(h); }, [toastOn, toast]);

  if (!p) return <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}><Text style={head(20)}>{t('noResults')}</Text></View>;
  const u = p.sided && side === 'LR' ? 2 : 1;
  const fits = !!carId && fitsCar(p);
  const feats = String((lang === 'zh' ? p.features_zh : lang === 'ms' ? p.features_ms : p.features_en) || p.features_en).split('\n').filter(Boolean);
  const cars = catalog!.vehicles.filter(v => p.vehicles.includes(v.id));
  const groups = [...cars.reduce((m, v) => { const k = `${v.make}|${v.model}|${v.gen}|${v.years}`; m.set(k, [...(m.get(k) || []), v]); return m; }, new Map<string, typeof cars>())];
  const jpCat = JP.cat[p.category] || '';

  const add = () => {
    thud();
    addLine({ id: p.id, side: p.sided ? side : '', qty });
    setToastOn(true);
  };

  return (
    <View style={{ flex: 1, backgroundColor: C.card }}>
      <ScrollView contentContainerStyle={{ paddingBottom: 20 }} showsVerticalScrollIndicator={false}>
        <View style={[s.hero, { height: 360 + insets.top }]}>
          <View style={{ position: 'absolute', left: -12, top: 110 + insets.top }}><Watermark width={430} /></View>
          <Stripes style={{ right: -50, top: -40 }} height={480 + insets.top} scale={1.35} />
          <Image source={{ uri: p.image_url }} style={[s.img, { top: insets.top + 58 }]} contentFit="contain" transition={150} />
          {jpCat ? <Vertical columns={[jpCat]} size={11} color="#97958F" font="ZenKakuGothicNew-Medium" style={{ position: 'absolute', left: 20, top: insets.top + 120 }} /> : null}
          <View style={[s.nav, { top: insets.top + 6 }]}>
            <Press onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))} style={s.cb} accessibilityLabel="Back"><Icon name="back" size={20} stroke={2} /></Press>
            <Press onPress={() => Share.share({ message: `${name(p)} — Nikken Select\n${API}` }).catch(() => {})} style={s.cb} accessibilityLabel="Share"><Icon name="share" size={19} stroke={1.8} /></Press>
          </View>
        </View>

        <View style={s.sheet}>
          <Text style={head(12.5, APPLE ? C.sub : C.red, 1.4)}>{p.brand}{p.line ? ` · ${p.line}` : ''}</Text>
          <Text style={[head(32), { marginTop: 6, width: fits ? '78%' : '100%', lineHeight: 31 }]}>{name(p)}</Text>
          <View style={{ flexDirection: 'row', gap: 10, marginTop: 6, alignItems: 'center' }}>
            {jpCat ? <Text style={jp(11.5)}>{jpCat}</Text> : null}
            <Text style={{ fontSize: 11.5, color: C.sub, letterSpacing: 0.4 }}>{t('partNo').toUpperCase()} {p.sku}</Text>
          </View>
          {fits ? <View style={{ position: 'absolute', right: 18, top: 16 }}><Hanko size={60} /></View> : null}
          {carId ? (
            <View style={[s.fitline, !fits && { backgroundColor: C.paper }]}>
              <Icon name={fits ? 'check' : 'close'} size={16} color={fits ? C.blushInk : C.sub} stroke={2.4} />
              <Text style={{ fontSize: 13, color: fits ? C.blushInk : C.sub, flex: 1 }}>{fits ? t('fits', { car: carLabel }) : t('notListed', { car: carLabel })}</Text>
            </View>
          ) : null}

          <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 7, marginTop: 14 }}>
            <Money sen={p.price} size={36} />
            <Text style={head(13, C.sub, 1)}>{t('perPiece')}</Text>
            {p.price < p.retail_price ? <Text style={{ fontSize: 14, color: C.faint, textDecorationLine: 'line-through', marginLeft: 4 }}>RM {(p.retail_price / 100).toLocaleString('en-MY')}</Text> : null}
          </View>
          {catalog!.trade || catalog!.membership.pct ? (
            <View style={{ flexDirection: 'row', gap: 6, marginTop: 8, flexWrap: 'wrap' }}>
              {catalog!.trade ? <View style={s.trade}><Text style={head(11.5, '#fff', 1)}>{catalog!.level === 'shop' ? t('partsShop') : t('workshop')} · {t('trade')}</Text></View> : null}
              {catalog!.membership.pct && catalog!.membership.tier ? <View style={[s.trade, { backgroundColor: C.red }]}><Text style={head(11.5, '#fff', 1)}>{catalog!.membership.tier.mark} {catalog!.membership.tier.name} −{catalog!.membership.pct}%</Text></View> : null}
            </View>
          ) : null}
          {!catalog!.trade && !token ? <Press onPress={() => router.push({ pathname: '/account', params: { mode: 'apply', kind: 'trade' } })} style={{ marginTop: 4, alignSelf: 'flex-start' }}><Text style={{ fontSize: 12.5, color: C.sub, textDecorationLine: 'underline' }}>{t('tradeHint')}</Text></Press> : null}

          <View style={{ flexDirection: 'row', gap: 10, marginTop: 12, alignItems: 'center' }}>
            {p.sided ? <Segmented<'L' | 'R' | 'LR'> value={side} onChange={setSide} style={{ flex: 1 }}
              options={[{ value: 'L', label: t('left') }, { value: 'R', label: t('right') }, { value: 'LR', label: t('pairLR') }]} /> : <View style={{ flex: 1 }} />}
            <View style={s.step}>
              <Press onPress={() => { tap(); setQty(Math.max(1, qty - 1)); }} style={s.sb} accessibilityLabel="−"><Icon name="minus" size={16} color={C.sub} stroke={2} /></Press>
              <Text style={head(17)}>{qty}</Text>
              <Press onPress={() => { tap(); setQty(Math.min(999, qty + 1)); }} style={s.sb} accessibilityLabel="+"><Icon name="plus" size={16} color={C.sub} stroke={2} /></Press>
            </View>
          </View>

          <View style={s.specs}>
            <View style={s.spec}><Text style={head(18)} numberOfLines={1}>{p.warranty ? p.warranty.split('/')[0].replace('months', 'MO').trim() : '—'}</Text><Text style={s.specL}>{t('warranty')}</Text></View>
            <View style={s.spec}><Text style={head(18, p.stock > 0 ? C.ink : C.red)} numberOfLines={1}>{p.stock > 5 ? t('inStock') : p.stock > 0 ? t('lowStock') : '—'}</Text><Text style={s.specL}>{t('availability')}</Text></View>
            <View style={s.spec}><Text style={head(18)}>{cars.length}</Text><Text style={s.specL}>{t('fitsList')}</Text></View>
          </View>
          {p.stock <= 0 ? <Text style={{ fontSize: 12.5, color: C.sub, marginTop: 8 }}>{t('noStock')}</Text> : null}

          {feats.length ? <View style={{ marginTop: 16, gap: 8 }}>{feats.map(f => (
            <View key={f} style={{ flexDirection: 'row', gap: 10, alignItems: 'center' }}><View style={s.sq} /><Text style={{ fontSize: 14, color: C.ink, flex: 1 }}>{f}</Text></View>
          ))}</View> : null}

          {p.oem?.length ? <>
            <Text style={[head(15, C.ink, 1), { marginTop: 18 }]}>{t('oemList')}</Text>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 8 }}>
              {p.oem.map(o => <View key={o} style={s.carChip}><Text selectable style={{ fontSize: 13, color: C.ink, fontVariant: ['tabular-nums'] }}>{o}</Text></View>)}
            </View>
          </> : null}
          {cars.length ? <>
            <Text style={[head(15, C.ink, 1), { marginTop: 18 }]}>{t('fitsList')} · {t('fitsCount', { n: cars.length })}</Text>
            <View style={s.fitBox}>
              {groups.map(([k, vs], i) => (
                <View key={k} style={[s.fitRow, i > 0 && s.fitLine]}>
                  <Text style={{ fontSize: 14, fontWeight: '600', color: C.ink }}>{vs[0].make} {vs[0].model}</Text>
                  <Text style={{ fontSize: 12, color: C.sub, marginTop: 1 }}>{[vs[0].gen, vs[0].years].filter(Boolean).join(' · ')}</Text>
                  <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 5, marginTop: 6 }}>
                    {vs.map(v => <View key={v.id} style={[s.carChip, v.id === carId && { borderColor: C.red, backgroundColor: C.blush }]}><Text style={{ fontSize: 12, color: v.id === carId ? C.red : C.ink }}>{[v.engine, v.trans].filter(Boolean).join(' ') || carSpec(v)}</Text></View>)}
                  </View>
                </View>
              ))}
            </View>
          </> : null}
        </View>
      </ScrollView>

      {toastOn ? (
        <Animated.View style={[s.toast, { bottom: 96 + insets.bottom, opacity: toast, transform: [{ translateY: toast.interpolate({ inputRange: [0, 1], outputRange: [12, 0] }) }] }]}>
          <Icon name="check" size={16} color="#fff" stroke={2.6} /><Text style={{ color: '#fff', fontWeight: '600', flex: 1 }}>{t('added')}</Text>
          <Press onPress={() => router.navigate('/cart')}><Text style={head(14, '#fff', 1)}>{t('cart')} →</Text></Press>
        </Animated.View>
      ) : null}

      <View style={[s.bar, { paddingBottom: Math.max(insets.bottom, 12) }]}>
        <View style={{ flex: 1 }}>
          <Text style={head(11, C.sub, 1.4)}>{p.sided && side === 'LR' ? `${t('pair')} · ${qty} ${t('set')}` : `${qty} ${t('piece')}`}</Text>
          <View style={{ marginTop: 4 }}><Money sen={p.price * u * qty} size={30} /></View>
        </View>
        <SkewButton label={t('addToCart')} onPress={add} width={200} icon={<Icon name="bag" size={20} color="#fff" stroke={2} />} />
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  hero: { backgroundColor: C.tile, overflow: 'hidden' },
  img: { position: 'absolute', left: 48, right: 48, bottom: 40, transform: [{ rotate: '-8deg' }] },
  nav: { position: 'absolute', left: 16, right: 16, flexDirection: 'row', justifyContent: 'space-between' },
  cb: { width: 44, height: 44, borderRadius: 22, backgroundColor: 'rgba(255,255,255,0.94)', alignItems: 'center', justifyContent: 'center' },
  sheet: { marginTop: -24, backgroundColor: C.card, borderTopLeftRadius: 24, borderTopRightRadius: 24, paddingHorizontal: 18, paddingTop: 20 },
  fitline: { marginTop: 12, flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: C.blush, borderRadius: 10, paddingHorizontal: 11, paddingVertical: 9 },
  trade: { backgroundColor: C.ink, paddingHorizontal: 8, paddingVertical: 5, borderRadius: 4 },
  step: { flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderColor: C.line, borderRadius: 12, height: 44 },
  sb: { width: 34, height: 44, alignItems: 'center', justifyContent: 'center' },
  specs: { flexDirection: 'row', gap: 8, marginTop: 12 },
  spec: { flex: 1, borderWidth: 1, borderColor: C.line, borderRadius: 10, paddingHorizontal: 10, paddingVertical: 9 },
  specL: { fontSize: 9.5, fontWeight: '600', color: C.sub, letterSpacing: 0.5, marginTop: 4, textTransform: 'uppercase' },
  sq: { width: 7, height: 7, backgroundColor: C.red, transform: sk('-15deg') },
  carChip: { borderWidth: 1, borderColor: C.line, borderRadius: 7, paddingHorizontal: 8, paddingVertical: 4 },
  fitBox: { marginTop: 8, borderWidth: 1, borderColor: C.line, borderRadius: 14, overflow: 'hidden' },
  fitRow: { paddingHorizontal: 12, paddingVertical: 10 },
  fitLine: { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: C.line },
  toast: { position: 'absolute', left: 16, right: 16, backgroundColor: C.ink, borderRadius: 14, flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 16, paddingVertical: 13 },
  bar: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 16, paddingTop: 12, backgroundColor: '#fff', borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: C.line },
});
