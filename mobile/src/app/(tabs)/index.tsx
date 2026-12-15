import React from 'react';
import { CAR_PICKER } from '../../lib/features';
import { Banners } from '../../components/Banners';
import { BizCta, BizHome } from '../../components/BizHome';
import { RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { Image } from 'expo-image';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useApp } from '../../lib/store';
import { C, head, jp, APPLE, brandHead } from '../../lib/theme';
import { JP } from '../../lib/jp';
import { Icon } from '../../components/Icon';
import { CarArt, Logo, Stripes, Vertical } from '../../components/Brand';
import { ProductCard } from '../../components/ProductCard';
import { Press, SectionHead, SkewButton } from '../../components/UI';
import { NeedsCatalog } from '../../components/Screen';
import { carName, carSpec } from '../../lib/api';

export default function Home() {
  return <NeedsCatalog><HomeInner /></NeedsCatalog>;
}

function HomeInner() {
  const { catalog, t, lang, carId, carYear, fitsCar, setPartsFilter, reload, orders, biz } = useApp();
  const insets = useSafeAreaInsets();
  const [refreshing, setRefreshing] = React.useState(false);
  const c = catalog!;
  const car = c.vehicles.find(v => v.id === carId);
  const fitting = c.products.filter(fitsCar);
  const rail = car ? fitting : c.products;
  const hero = c.products.find(p => p.sku === 'NK-ULX-FS') || c.products.find(p => p.line) || c.products[0];
  const catName = (k: string) => { const x = c.categories.find(cc => cc.key === k); return x ? (lang === 'zh' ? x.name_zh : lang === 'ms' ? x.name_ms : x.name_en) || x.name_en : k; };
  const goCat = (cat: string) => { setPartsFilter({ cat, brand: '' }); router.navigate('/parts'); };

  return (
    <ScrollView style={{ flex: 1 }} contentContainerStyle={{ paddingTop: insets.top, paddingBottom: 28 }} showsVerticalScrollIndicator={false}
      refreshControl={<RefreshControl refreshing={refreshing} tintColor={C.red} onRefresh={async () => { setRefreshing(true); await reload(); setRefreshing(false); }} />}>
      <View style={s.top}>
        <Logo height={36} />
        <Press onPress={() => router.navigate('/me')} style={s.ibtn} accessibilityLabel={t('myOrders')}>
          <Icon name="bell" size={21} />
          {orders.length ? <View style={s.dot} /> : null}
        </Press>
      </View>

      <Press onPress={() => router.push('/search')} style={s.search} accessibilityRole="search">
        <Icon name="search" size={19} color={C.sub} />
        <Text style={{ flex: 1, color: C.sub, fontSize: 14.5 }} numberOfLines={1}>{t('searchPh')}</Text>
      </Press>

      {c.notice ? <Text style={s.notice}>{c.notice}</Text> : null}

      {biz ? <BizHome /> : !c.account ? <BizCta /> : null}

      <Banners banners={c.banners || []} first={hero ? (
        <Press onPress={() => router.push(`/product/${hero.id}`)} style={[s.banner, { flex: 1, marginHorizontal: 0, marginTop: 0 }]}>
          <Stripes style={{ right: -40, top: -30 }} height={230} />
          <Image source={{ uri: hero.image_url }} style={s.bimg} contentFit="contain" />
          <Vertical columns={JP.tagline} size={18} style={{ position: 'absolute', left: 16, top: 16 }} />
          <View style={s.bt}>
            <Text style={brandHead(12.5, C.red, 1.4)}>{t('bannerEb')}</Text>
            <Text style={[brandHead(26), { marginTop: 6, lineHeight: 25 }]}>{t('bannerTitle')}</Text>
            <SkewButton slant label={t('shopNow')} color={C.ink} height={32} width={124} style={{ marginTop: 12, marginLeft: -3 }} onPress={() => router.push(`/product/${hero.id}`)} />
          </View>
        </Press>
      ) : undefined} />

      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 16, gap: 8, paddingTop: 16 }}>
        {c.categories.map(k => (
          <Press key={k.key} onPress={() => goCat(k.key)} style={s.cat}>
            <View style={s.cc}><Icon name={k.key} size={26} stroke={1.5} /></View>
            <Text style={[head(12.5, C.ink, 0.5), { marginTop: 7, textAlign: 'center' }]} numberOfLines={APPLE ? 2 : 1}>{catName(k.key)}</Text>
            <Text style={[jp(9.5), { marginTop: 3, letterSpacing: 0.5 }]}>{JP.cat[k.key] || ''}</Text>
          </Press>
        ))}
      </ScrollView>

      {biz || !CAR_PICKER ? null : <Press onPress={() => router.push(car ? '/garage' : '/add-car')} style={s.garage}>
        <Text style={[head(11.5, C.sub, 1.4)]}>{t('myGarage')}  <Text style={jp(10)}>{JP.garage}</Text></Text>
        {car ? <>
          <Text style={[head(24), { marginTop: 6 }]} numberOfLines={1}>{car.make} {carName(car)}</Text>
          <Text style={{ fontSize: 12, color: C.sub, marginTop: 2 }}>{[carYear, carSpec(car)].filter(Boolean).join(' · ')}</Text>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5, marginTop: 7 }}>
            <Icon name="check" size={13} color={C.red} stroke={2.6} /><Text style={head(13, C.red, 1)}>{t('partsFit', { n: fitting.length })}</Text>
          </View>
        </> : <>
          <Text style={[head(24), { marginTop: 6 }]}>{t('addCar')}</Text>
          <Text style={{ fontSize: 12.5, color: C.sub, marginTop: 4, width: 170 }}>{t('addCarSub')}</Text>
        </>}
        <View style={{ position: 'absolute', right: 16, bottom: 14 }}><CarArt width={124} /></View>
        <View style={{ position: 'absolute', right: 12, top: 12 }}><Icon name="chevR" size={18} color={C.sub} /></View>
      </Press>}

      <SectionHead title={car ? t('fitsYour', { car: car.model }) : t('recommended')} jpLabel={car ? JP.fitParts : JP.recommended}
        action={t('viewAll')} onAction={() => goCat('all')} style={{ paddingHorizontal: 16, marginTop: 22, marginBottom: 12 }} />
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 16, gap: 10 }}>
        {rail.map(p => <ProductCard key={p.id} p={p} width={152} />)}
      </ScrollView>
    </ScrollView>
  );
}

const s = StyleSheet.create({
  top: { height: 54, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16 },
  ibtn: { width: 44, height: 44, borderRadius: 22, backgroundColor: C.card, borderWidth: 1, borderColor: C.line, alignItems: 'center', justifyContent: 'center' },
  dot: { position: 'absolute', top: 9, right: 10, width: 8, height: 8, borderRadius: 4, backgroundColor: C.red, borderWidth: 1.5, borderColor: '#fff' },
  search: { marginHorizontal: 16, marginTop: 4, height: 46, borderRadius: 14, backgroundColor: C.card, borderWidth: 1, borderColor: C.line, flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 14 },
  notice: { marginHorizontal: 16, marginTop: 8, fontSize: 11.5, color: '#9A6400', backgroundColor: '#FFF4DC', paddingHorizontal: 10, paddingVertical: 6, borderRadius: 8, overflow: 'hidden' },
  banner: { marginHorizontal: 16, marginTop: 12, height: 158, borderRadius: 18, backgroundColor: C.card, borderWidth: 1, borderColor: C.line, overflow: 'hidden' },
  bimg: { position: 'absolute', right: 22, top: -8, width: 120, height: 168, transform: [{ rotate: '-13deg' }] },
  bt: { position: 'absolute', left: 74, top: 18, width: 160 },
  cat: { width: APPLE ? 78 : 66, alignItems: 'center' },
  cc: { width: 54, height: 54, borderRadius: 17, backgroundColor: C.card, borderWidth: 1, borderColor: C.line, alignItems: 'center', justifyContent: 'center' },
  garage: { marginHorizontal: 16, marginTop: 16, minHeight: 100, borderRadius: 18, backgroundColor: C.card, borderWidth: 1, borderColor: C.line, padding: 15, overflow: 'hidden' },
});
