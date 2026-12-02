import React, { useMemo, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useApp } from '../../lib/store';
import { C, head, jp } from '../../lib/theme';
import { JP } from '../../lib/jp';
import { Icon } from '../../components/Icon';
import { CarArt, Hanko } from '../../components/Brand';
import { Card, Chip, Press, SkewButton, tap } from '../../components/UI';
import { NeedsCatalog } from '../../components/Screen';
import { carName, carSpec } from '../../lib/api';

export default function Garage() {
  return <NeedsCatalog><GarageInner /></NeedsCatalog>;
}

function GarageInner() {
  const { catalog, t, carId, setCarId, fitsCar, setPartsFilter } = useApp();
  const insets = useSafeAreaInsets();
  const c = catalog!;
  const car = c.vehicles.find(v => v.id === carId);
  const makes = useMemo(() => [...new Set(c.vehicles.map(v => v.make))], [c.vehicles]);
  const [make, setMake] = useState(car?.make || makes[0] || '');
  const models = useMemo(() => [...new Set(c.vehicles.filter(v => v.make === make).map(v => v.model))].sort(), [c.vehicles, make]);
  const [model, setModel] = useState(car?.model || '');
  const pickMake = (m: string) => { setMake(m); setModel(''); };
  const fitting = c.products.filter(fitsCar).length;

  return (
    <ScrollView contentContainerStyle={{ paddingTop: insets.top, paddingBottom: 28 }} showsVerticalScrollIndicator={false}>
      <View style={s.title}><Text style={head(38)}>{t('myGarage')}</Text><Text style={jp(12)}>{JP.garage}</Text></View>

      <Card style={{ marginHorizontal: 16, marginTop: 12, padding: 18, overflow: 'hidden' }}>
        {car ? <>
          <Text style={head(12, C.sub, 1.4)}>{car.make}</Text>
          <Text style={[head(34), { marginTop: 4 }]}>{carName(car)}</Text>
          <Text style={{ fontSize: 13, color: C.sub, marginTop: 2 }}>{carSpec(car)}</Text>
          <View style={{ alignItems: 'center', marginTop: 14 }}><CarArt width={250} /></View>
          <View style={{ position: 'absolute', right: 18, top: 16 }}><Hanko size={58} /></View>
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 16 }}>
            <Text style={head(16, C.red, 1)}>{t('partsFit', { n: fitting })}</Text>
            <SkewButton label={t('viewAll')} color={C.ink} height={38} width={140} onPress={() => { setPartsFilter({ cat: 'all', brand: '' }); router.navigate('/parts'); }} />
          </View>
        </> : <>
          <View style={{ alignItems: 'center', paddingVertical: 8 }}><CarArt width={220} color={C.faint} /></View>
          <Text style={[head(24), { marginTop: 10 }]}>{t('addCar')}</Text>
          <Text style={{ fontSize: 13.5, color: C.sub, marginTop: 4, lineHeight: 19 }}>{t('garageEmpty')}</Text>
        </>}
      </Card>

      <Text style={[head(17, C.ink, 1), { marginHorizontal: 18, marginTop: 22 }]}>{car ? t('change') : t('chooseCar')}</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 16, gap: 8, marginTop: 10 }}>
        {makes.map(m => <Chip key={m} label={m} on={make === m} onPress={() => pickMake(m)} />)}
      </ScrollView>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 16, gap: 8, marginTop: 8 }}>
        {models.map(m => <Chip key={m} label={m} on={model === m} onPress={() => setModel(model === m ? '' : m)} />)}
      </ScrollView>
      <Card style={{ marginHorizontal: 16, marginTop: 12 }}>
        {c.vehicles.filter(v => v.make === make && (!model || v.model === model)).map((v, i) => {
          const on = v.id === carId;
          const n = c.products.filter(p => p.vehicles.includes(v.id)).length;
          return (
            <Press key={v.id} onPress={() => { tap(); setCarId(on ? null : v.id); }} style={[s.row, i > 0 && s.rowLine]} accessibilityRole="radio" accessibilityState={{ checked: on }}>
              <View style={[s.radio, on && s.radioOn]} />
              <View style={{ flex: 1 }}>
                <Text style={{ fontSize: 15, fontWeight: '600', color: C.ink }}>{carName(v)}</Text>
                <Text style={{ fontSize: 12.5, color: C.sub, marginTop: 2 }}>{carSpec(v)}</Text>
              </View>
              <Text style={head(13, C.sub, 0.8)}>{t('partsFit', { n })}</Text>
            </Press>
          );
        })}
      </Card>
      {car ? <Press onPress={() => setCarId(null)} style={{ alignSelf: 'center', marginTop: 16, padding: 8 }}><Text style={{ color: C.sub, fontSize: 13.5 }}>{t('removeCar')}</Text></Press> : null}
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
