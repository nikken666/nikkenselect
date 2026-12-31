import React, { useState } from 'react';
import { View } from 'react-native';
import { Image } from 'expo-image';
import { router, useLocalSearchParams } from 'expo-router';
import { ActionBar } from '../../components/ActionBar';
import { Hanko } from '../../components/Brand';
import { Icon } from '../../components/Icon';
import { NeedsCatalog, Page } from '../../components/Page';
import { Segmented } from '../../components/Segmented';
import { Money, Txt } from '../../components/Txt';
import { Empty, Group, Note, Press, Row, Stepper, Tag } from '../../components/UI';
import { carSpec, type Vehicle } from '../../lib/api';
import { thud } from '../../lib/feel';
import { rm, whole, yearSpan } from '../../lib/format';
import { shareProduct } from '../../lib/share';
import { useApp } from '../../lib/store';
import { R, round, S, useTheme } from '../../lib/theme';

export default function ProductScreen() {
  return <NeedsCatalog title=""><Inner /></NeedsCatalog>;
}

const FEW = 6; // cars shown before "Show all"

function Inner() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const T = useTheme(), { catalog, t, lang, name, carId, carLabel, fitsCar, addLine, cart, token } = useApp();
  const c = catalog!, p = c.products.find(x => String(x.id) === String(id));
  const [side, setSide] = useState<'L' | 'R' | 'LR'>('LR');
  const [qty, setQty] = useState(1), [all, setAll] = useState(false);
  if (!p) return <Page title=""><Empty icon="search" title={t('noMatch')} action={t('allParts')} onAction={() => router.navigate('/parts')} /></Page>;

  const pair = p.sided && side === 'LR', fits = !!carId && fitsCar(p), off = p.price < p.retail_price;
  const feats = String((lang === 'zh' ? p.features_zh : lang === 'ms' ? p.features_ms : p.features_en) || p.features_en).split('\n').filter(Boolean);
  const cars = c.vehicles.filter(v => p.vehicles.includes(v.id));
  const groups = [...cars.reduce((m, v) => { const k = `${v.make}|${v.model}|${v.gen}|${v.years}`; m.set(k, [...(m.get(k) || []), v]); return m; }, new Map<string, Vehicle[]>())];
  const inCart = cart.reduce((a, l) => a + (l.id === p.id ? l.qty : 0), 0), count = cart.reduce((a, l) => a + l.qty, 0);
  const add = () => { thud(); addLine({ id: p.id, side: p.sided ? side : '', qty }); };

  return (
    <Page title={p.sku} actions={[{ icon: 'share', label: t('share'), onPress: () => shareProduct(p, name(p)) }, { icon: 'bag', label: t('cart'), badge: count, onPress: () => router.navigate('/cart') }]}
      bar={<ActionBar note={pair ? `${t('pair')} · ${qty} ${t('set')}` : `${qty} ${t('piece')}`} sen={p.price * (pair ? 2 : 1) * qty} label={t('addToCart')} onPress={add}
        state={inCart ? { text: `${t('inCart')}: ${inCart}`, label: t('viewCart'), onPress: () => router.navigate('/cart') } : undefined} />}>
      <View style={[round(R.group), { height: 320, backgroundColor: T.C.photo, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }, T.contrast && { borderWidth: 1, borderColor: T.C.edge }]}>
        <Image source={{ uri: p.image_url }} style={{ width: '88%', height: '90%' }} contentFit="contain" transition={T.still ? 0 : 150} accessibilityLabel={name(p)} />
        {fits ? <View style={{ position: 'absolute', right: S.l, top: S.l }}><Hanko size={60} /></View> : null}
      </View>

      <View style={{ paddingHorizontal: S.xs, paddingTop: S.xl }}>
        <Txt s="subhead" c="label2">{p.brand}{p.line ? ` · ${p.line}` : ''}</Txt>
        <Txt s="title1" h>{name(p)}</Txt>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'baseline', columnGap: S.s, marginTop: S.s }}>
          <Money sen={p.price} s="title2" w="700" />
          <Txt s="subhead" c="label2">{t('perPiece')}</Txt>
          {off ? <Txt s="subhead" c="label2" num style={{ textDecorationLine: 'line-through' }} accessibilityLabel={`${t('retail')} ${rm(p.retail_price)}`}>{rm(p.retail_price)}</Txt> : null}
        </View>
        {c.trade || c.membership.pct ? (
          <View style={{ flexDirection: 'row', gap: S.s, marginTop: S.s, flexWrap: 'wrap' }}>
            {c.trade ? <Tag tone="ok" icon="check" label={`${t(c.level === 'shop' ? 'partsShop' : 'workshop')} · ${t('trade')}`} /> : null}
            {c.membership.pct && c.membership.tier ? <Tag tone="red" label={`${c.membership.tier.name} −${c.membership.pct}%`} /> : null}
          </View>
        ) : null}
      </View>
      {!c.trade && !token ? <Press onPress={() => router.push({ pathname: '/account', params: { mode: 'apply', kind: 'trade' } })} style={{ minHeight: 44, justifyContent: 'center', alignSelf: 'flex-start', paddingHorizontal: S.xs }}><Txt s="subhead" w="600" c="accent">{t('tradeHint')}</Txt></Press> : null}
      {carId ? <Note tone={fits ? 'ok' : 'gray'} icon={fits ? 'okFill' : 'info'} text={t(fits ? 'fits' : 'notListed', { car: carLabel })} /> : null}

      <Group style={{ marginTop: S.l }}>
        {p.sided ? <View style={{ padding: S.l }}><Segmented value={side} onChange={setSide} label={t('side')} options={[{ value: 'L', label: t('left') }, { value: 'R', label: t('right') }, { value: 'LR', label: t('pair') }]} /></View> : null}
        <Row title={t('quantity')} right={<Stepper value={qty} name={name(p)} onChange={setQty} />} />
      </Group>

      <Group>
        <Row title={t('partNo')} value={p.sku} selectable />
        <Row title={t('availability')} value={p.stock > 5 ? t('inStock') : p.stock > 0 ? t('lowStock') : undefined} sub={p.stock > 0 ? undefined : t('noStock')} />
        {p.warranty ? <Row title={t('warranty')} value={p.warranty} /> : null}
      </Group>

      {feats.length ? (
        <Group title={t('features')}>
          <View style={{ padding: S.l, gap: 10 }}>{feats.map(f => <View key={f} style={{ flexDirection: 'row', gap: 10 }}><View style={{ paddingTop: 3 }}><Icon name="check" size={16} c="label2" w="semibold" /></View><Txt style={{ flex: 1 }}>{f}</Txt></View>)}</View>
        </Group>
      ) : null}

      {p.oem?.length ? <Group title={t('oemList')}><View style={{ flexDirection: 'row', flexWrap: 'wrap', columnGap: S.xxl, rowGap: 10, padding: S.l }}>{p.oem.map(o => <Txt key={o} num selectable>{o}</Txt>)}</View></Group> : null}

      {cars.length ? (
        <Group title={`${t('fitsList')} · ${cars.length}`}>
          {(all ? groups : groups.slice(0, FEW)).map(([k, vs]) => {
            const mine = vs.some(v => v.id === carId);
            return <Row key={k} title={`${vs[0].make} ${vs[0].model}`} bold={mine} sub={[[vs[0].gen, vs[0].years && yearSpan(vs[0].years, t('now'))].filter(Boolean).join(' · '), vs.map(v => whole([v.engine, v.trans].filter(Boolean).join(' ') || carSpec(v))).join(', ')].filter(Boolean).join('\n')} right={mine ? <Icon name="okFill" size={20} c="ok" /> : undefined} />;
          })}
          {groups.length > FEW && !all ? <Row title={t('showAll', { n: cars.length })} open={false} onPress={() => setAll(true)} /> : null}
        </Group>
      ) : null}
    </Page>
  );
}
