import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { Redirect, router } from 'expo-router';
import { CAR_PICKER } from '../../lib/features';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useApp } from '../../lib/store';
import { C, head, jp } from '../../lib/theme';
import { JP } from '../../lib/jp';
import { Icon } from '../../components/Icon';
import { CarArt, Hanko } from '../../components/Brand';
import { Card, Press, SkewButton, tap } from '../../components/UI';
import { NeedsCatalog } from '../../components/Screen';
import { carName, carSpec } from '../../lib/api';

export default function Garage() {
  return <NeedsCatalog><GarageInner /></NeedsCatalog>;
}

function GarageInner() {
  const { catalog, t, carId, carYear, setCarId, fitsCar, setPartsFilter, biz } = useApp();
  const insets = useSafeAreaInsets();
  const c = catalog!;
  if (!biz && !CAR_PICKER) return <Redirect href="/" />;
  if (biz) return (
    <ScrollView contentContainerStyle={{ paddingTop: insets.top, paddingBottom: 28 }}>
      <View style={s.title}><Text style={head(38)}>{t('tCars')}</Text></View>
      <Card style={{ marginHorizontal: 16, marginTop: 12, padding: 18 }}>
        <View style={{ alignItems: 'center', paddingVertical: 6 }}><CarArt width={220} /></View>
        <Text style={[head(24), { marginTop: 10 }]}>{t('byCar')}</Text>
        <Text style={{ fontSize: 15, color: C.sub, marginTop: 6, lineHeight: 20 }}>{t('byCarSub')}</Text>
      </Card>
      <View style={{ marginHorizontal: 12, marginTop: 16 }}>
        <SkewButton label={t('byCarStart')} icon={<Icon name="search" size={19} color="#fff" stroke={2} />} onPress={() => { tap(); router.push({ pathname: '/add-car', params: { mode: 'lookup' } }); }} />
      </View>
    </ScrollView>
  );
  const car = c.vehicles.find(v => v.id === carId);
  const fitting = c.products.filter(fitsCar).length;
  return (
    <ScrollView contentContainerStyle={{ paddingTop: insets.top, paddingBottom: 28 }} showsVerticalScrollIndicator={false}>
      <View style={s.title}><Text style={head(38)}>{t('myGarage')}</Text><Text style={jp(12)}>{JP.garage}</Text></View>
      <Card style={{ marginHorizontal: 16, marginTop: 12, padding: 18, overflow: 'hidden' }}>
        {car ? <>
          <Text style={head(12, C.sub, 1.4)}>{car.make}</Text>
          <Text style={[head(32), { marginTop: 4, width: '78%' }]}>{carName(car)}</Text>
          <Text style={{ fontSize: 13, color: C.sub, marginTop: 2 }}>{[carYear, carSpec(car)].filter(Boolean).join(' · ')}</Text>
          <View style={{ alignItems: 'center', marginTop: 14 }}><CarArt width={250} /></View>
          <View style={{ position: 'absolute', right: 18, top: 16 }}><Hanko size={58} /></View>
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 16 }}>
            <Text style={head(16, C.red, 1)}>{t('partsFit', { n: fitting })}</Text>
            <SkewButton label={t('viewAll')} color={C.ink} height={38} width={140} onPress={() => { setPartsFilter({ cat: 'all', brand: '' }); router.navigate('/parts'); }} />
          </View>
        </> : <>
          <View style={{ alignItems: 'center', paddingVertical: 8 }}><CarArt width={220} color={C.faint} /></View>
          <Text style={[head(26), { marginTop: 10 }]}>{t('addCar')}</Text>
          <Text style={{ fontSize: 13.5, color: C.sub, marginTop: 4, lineHeight: 19 }}>{t('garageEmpty')}</Text>
        </>}
      </Card>
      <View style={{ marginHorizontal: 12, marginTop: 16 }}>
        <SkewButton label={car ? t('startAgain') : t('addCar')} color={car ? C.ink : C.red} icon={<Icon name="car" size={20} color="#fff" stroke={1.9} />} onPress={() => { tap(); router.push('/add-car'); }} />
      </View>
      {car ? <Press onPress={() => setCarId(null)} style={{ alignSelf: 'center', marginTop: 14, padding: 8 }}><Text style={{ color: C.sub, fontSize: 13.5 }}>{t('removeCar')}</Text></Press> : null}
    </ScrollView>
  );
}

const s = StyleSheet.create({
  title: { flexDirection: 'row', alignItems: 'baseline', gap: 9, paddingHorizontal: 18, paddingTop: 8 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 14, paddingVertical: 13 },
  rowLine: { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: C.line },
  radio: { width: 22, height: 22, borderRadius: 11, borderWidth: 1.6, borderColor: '#C9C8C2' },
  radioOn: { borderWidth: 6.5, borderColor: C.red },
});
