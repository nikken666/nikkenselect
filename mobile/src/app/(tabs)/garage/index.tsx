import React from 'react';
import { View } from 'react-native';
import { Redirect, router } from 'expo-router';
import { CarArt } from '../../../components/Brand';
import { NeedsCatalog, Page } from '../../../components/Page';
import { Txt } from '../../../components/Txt';
import { Button, Group, Row } from '../../../components/UI';
import { carName, carSpec } from '../../../lib/api';
import { CAR_PICKER } from '../../../lib/features';
import { useApp } from '../../../lib/store';
import { S } from '../../../lib/theme';

export default function Cars() {
  const { t, biz } = useApp();
  return <NeedsCatalog title={t(biz ? 'tCars' : 'myGarage')} large tab><Inner /></NeedsCatalog>;
}

/** Workshops and parts shops look up parts by car here. "My garage" of customers is switched off (lib/features.ts). */
function Inner() {
  const { catalog, t, carId, carYear, setCarId, fitsCar, setPartsFilter, biz } = useApp();
  const c = catalog!;
  if (!biz && !CAR_PICKER) return <Redirect href="/" />;
  const car = biz ? undefined : c.vehicles.find(v => v.id === carId);
  return (
    <Page title={t(biz ? 'tCars' : 'myGarage')} large tab>
      <View style={{ alignItems: 'center', paddingTop: S.xxxl, gap: S.s }}>
        <CarArt width={250} />
        <Txt s="title2" h center style={{ marginTop: S.l }}>{car ? `${car.make} ${carName(car)}` : t(biz ? 'byCar' : 'addCar')}</Txt>
        <Txt c="label2" center style={{ maxWidth: 420 }}>{car ? [carYear, carSpec(car)].filter(Boolean).join(' · ') : t(biz ? 'byCarSub' : 'garageEmpty')}</Txt>
      </View>
      {car ? (
        <Group>
          <Row title={t('partsFit', { n: c.products.filter(fitsCar).length })} icon="okFill" iconC="ok" onPress={() => { setPartsFilter({ cat: 'all', brand: '' }); router.navigate('/parts'); }} />
          <Row title={t('startAgain')} icon="car" onPress={() => router.push('/add-car')} />
          <Row title={t('removeCar')} icon="trash" danger onPress={() => setCarId(null)} />
        </Group>
      ) : (
        <Button label={t(biz ? 'byCarStart' : 'addCar')} style={{ marginTop: S.xxl }} onPress={() => router.push(biz ? { pathname: '/add-car', params: { mode: 'lookup' } } : '/add-car')} />
      )}
    </Page>
  );
}
