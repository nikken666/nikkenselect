import React from 'react';
import { ScrollView, View } from 'react-native';
import { router } from 'expo-router';
import { Banners } from '../../../components/Banners';
import { BizCta, BizHome } from '../../../components/BizHome';
import { CarArt } from '../../../components/Brand';
import { Icon } from '../../../components/Icon';
import { NeedsCatalog, Page } from '../../../components/Page';
import { ProductCard } from '../../../components/ProductCard';
import { SearchLink } from '../../../components/SearchLink';
import { Txt } from '../../../components/Txt';
import { Group, Note, Press, rail, Row, Section } from '../../../components/UI';
import { carName, carSpec } from '../../../lib/api';
import { CAR_PICKER } from '../../../lib/features';
import { useApp } from '../../../lib/store';
import { R, round, S, useTheme } from '../../../lib/theme';

export default function Home() {
  const { t, reload } = useApp();
  return <NeedsCatalog title={t('tHome')} logo tab onRefresh={reload}><Inner /></NeedsCatalog>;
}

function Inner() {
  const T = useTheme(), { catalog, t, lang, carId, carYear, fitsCar, setPartsFilter, reload, biz } = useApp();
  const c = catalog!;
  const car = c.vehicles.find(v => v.id === carId);
  const shown = car ? c.products.filter(fitsCar) : c.products;
  const hero = c.products.find(p => p.sku === 'NK-ULX-FS') || c.products.find(p => p.line) || c.products[0];
  const goCat = (cat: string) => { setPartsFilter({ cat, brand: '' }); router.navigate('/parts'); };
  return (
    <Page title={t('tHome')} logo tab onRefresh={reload} actions={[{ icon: 'box', label: t('myOrders'), onPress: () => router.navigate('/me') }]}>
      <SearchLink />
      {c.notice ? <Note text={c.notice} /> : null}
      {biz ? <BizHome /> : !c.account ? <BizCta /> : null}
      <Banners banners={c.banners || []} hero={hero} />

      <ScrollView {...rail} style={[rail.style, { marginTop: S.xxl }]} contentContainerStyle={[rail.contentContainerStyle, { flexGrow: 1 }]}>
        {c.categories.map(k => (
          <Press key={k.key} onPress={() => goCat(k.key)} style={[round(R.tile), { flexGrow: 1, flexBasis: T.big ? 160 : 104, minHeight: 88, padding: S.m, gap: S.s, alignItems: 'center', justifyContent: 'center', backgroundColor: T.C.cell }, T.contrast && { borderWidth: 1, borderColor: T.C.edge }]}>
            <Icon name={k.key} size={28} />
            <Txt s="footnote" w="600" center>{(lang === 'zh' ? k.name_zh : lang === 'ms' ? k.name_ms : k.name_en) || k.name_en}</Txt>
          </Press>
        ))}
      </ScrollView>

      {biz || !CAR_PICKER ? null : (
        <Group title={t('myGarage')}>
          <Row title={car ? `${car.make} ${carName(car)}` : t('addCar')} sub={car ? [carYear, carSpec(car), t('partsFit', { n: shown.length })].filter(Boolean).join(' · ') : t('addCarSub')} right={<CarArt width={92} />} onPress={() => router.push(car ? '/garage' : '/add-car')} />
        </Group>
      )}

      <Section title={car ? t('fitsYour', { car: car.model }) : t('recommended')} action={t('viewAll')} onAction={() => goCat('all')} />
      <ScrollView {...rail}>{shown.map(p => <ProductCard key={p.id} p={p} width={164} />)}</ScrollView>
      <View style={{ height: S.s }} />
    </Page>
  );
}
