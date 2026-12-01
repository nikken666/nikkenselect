import React, { useEffect, useMemo, useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { router } from 'expo-router';
import { Image } from 'expo-image';
import * as WebBrowser from 'expo-web-browser';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useApp } from '../../lib/store';
import { call, ApiError } from '../../lib/api';
import { getPushToken } from '../../lib/push';
import { C, head, jp } from '../../lib/theme';
import { JP } from '../../lib/jp';
import { rm } from '../../lib/format';
import { Icon } from '../../components/Icon';
import { Card, Chip, Money, Press, SkewButton, tap, thud } from '../../components/UI';
import { NeedsCatalog } from '../../components/Screen';
import { MapButtons } from '../../components/MapButtons';

const EAST = ['Sabah', 'Sarawak', 'Labuan'];
type Pay = 'pickup' | 'whatsapp' | 'cod' | 'online';

export default function Cart() {
  return <NeedsCatalog><CartInner /></NeedsCatalog>;
}

function Section({ title, jpLabel }: { title: string; jpLabel: string }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 18, marginTop: 22 }}>
      <View style={{ width: 4, height: 15, backgroundColor: C.red, transform: [{ skewX: '-20deg' }] }} />
      <Text style={head(17, C.ink, 1)}>{title}</Text>
      <Text style={jp(10.5)}>{jpLabel}</Text>
    </View>
  );
}

function CartInner() {
  const app = useApp();
  const { catalog, t, cart, setQty, removeLine, name, contact, setContact, token, lang, saveOrder, clearCart } = app;
  const insets = useSafeAreaInsets();
  const c = catalog!;
  const [how, setHow] = useState<'pickup' | 'deliver'>('pickup');
  const [pickupId, setPickupId] = useState<number>(c.pickups[0]?.id ?? 0);
  const [pay, setPay] = useState<Pay>('pickup');
  const [f, setF] = useState({ ...contact, note: '' });
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const [editing, setEditing] = useState(false);

  useEffect(() => { setF(x => ({ ...contact, ...x, name: x.name || contact.name, phone: x.phone || contact.phone })); }, [contact]);
  const acc = c.account;
  useEffect(() => { // fill empty fields from the signed-in account
    if (!acc) return;
    setF(x => ({ ...x, name: x.name || (acc.kind !== 'retail' ? acc.company || acc.name : acc.name), phone: x.phone || acc.phone, email: x.email || acc.email, address: x.address || acc.address, state: x.state || acc.state || 'Selangor' }));
  }, [acc]);
  useEffect(() => {
    const ok: Pay[] = how === 'pickup' ? ['pickup', 'whatsapp', 'online'] : ['whatsapp', 'cod', 'online'];
    if (!ok.includes(pay)) setPay(how === 'pickup' ? 'pickup' : 'whatsapp');
  }, [how]); // eslint-disable-line react-hooks/exhaustive-deps

  const lines = useMemo(() => cart.map((l, i) => ({ l, i, p: c.products.find(p => p.id === l.id) })).filter(x => x.p), [cart, c.products]);
  const sub = lines.reduce((a, { l, p }) => a + p!.price * (l.side === 'LR' ? 2 : 1) * l.qty, 0);
  const saved = lines.reduce((a, { l, p }) => a + Math.max(0, p!.retail_price - p!.price) * (l.side === 'LR' ? 2 : 1) * l.qty, 0);
  const ship = how !== 'deliver' ? 0 : c.shipping.freeOver > 0 && sub >= c.shipping.freeOver ? 0 : EAST.includes(f.state) ? c.shipping.east : c.shipping.peninsular;
  const fee = pay === 'online' ? Math.round((sub + ship) * c.onlineFee.pct / 100) + c.onlineFee.fixed : 0;
  const count = lines.reduce((a, { l }) => a + l.qty, 0);
  const feeLabel = [c.onlineFee.pct ? `+${c.onlineFee.pct}%` : '', c.onlineFee.fixed ? `+ ${rm(c.onlineFee.fixed)}` : ''].filter(Boolean).join(' ');
  const feeName = [c.onlineFee.pct ? `${c.onlineFee.pct}%` : '', c.onlineFee.fixed ? rm(c.onlineFee.fixed) : ''].filter(Boolean).join(' + ');
  // what this order would cost extra if paid online; pickup and bank transfer save exactly that
  const onlineExtra = c.onlinePayment && feeName ? Math.round((sub + ship) * c.onlineFee.pct / 100) + c.onlineFee.fixed : 0;
  const saves = (k: Pay) => onlineExtra > 0 && (k === 'pickup' || k === 'whatsapp');
  const sideLabel = (sd: string) => (sd === 'L' ? t('left') : sd === 'R' ? t('right') : sd === 'LR' ? t('pairLR') : '');

  if (!lines.length) {
    return (
      <View style={{ flex: 1, paddingTop: insets.top + 8 }}>
        <View style={s.title}><Text style={head(38)}>{t('cart')}</Text><Text style={jp(12)}>{JP.cart}</Text></View>
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', padding: 32, gap: 10 }}>
          <Icon name="bag" size={54} color={C.faint} stroke={1.3} />
          <Text style={head(24)}>{t('emptyCart')}</Text>
          <Text style={{ color: C.sub, textAlign: 'center' }}>{t('emptyCartSub')}</Text>
          <SkewButton label={t('browse')} color={C.ink} height={44} width={190} style={{ marginTop: 10 }} onPress={() => router.navigate('/parts')} />
        </View>
      </View>
    );
  }

  const place = async () => {
    setErr('');
    if (!f.name.trim() || !f.phone.trim()) return setErr(t('needContact'));
    if (how === 'deliver' && (!f.address.trim() || !f.state)) return setErr(t('needAddress'));
    setBusy(true);
    setContact({ name: f.name, phone: f.phone, email: f.email, address: f.address, state: f.state });
    try {
      const pushToken = await getPushToken();
      const r = await call<{ no: string; token: string; total: number; payUrl?: string }>('/api/orders', {
        token, body: { items: cart.map(l => ({ id: l.id, side: l.side, qty: l.qty })), name: f.name, phone: f.phone, email: f.email, note: f.note,
          fulfilment: how, pickupId, address: f.address, state: f.state, payment: pay, lang, source: 'app', pushToken },
      });
      thud();
      saveOrder({ no: r.no, t: r.token, total: r.total, at: new Date().toISOString() });
      clearCart();
      if (r.payUrl) await WebBrowser.openBrowserAsync(r.payUrl).catch(() => {});
      router.push({ pathname: '/order/[no]', params: { no: r.no, t: r.token, fresh: '1' } });
    } catch (e) {
      setErr(e instanceof ApiError && e.code === 'missing_address' ? t('needAddress') : t('orderFailed'));
    } finally { setBusy(false); }
  };

  const PayRow = ({ k, title, subT, free }: { k: Pay; title: string; subT: string; free: boolean }) => (
    <Press onPress={() => { tap(); setPay(k); }} style={[s.row, k !== payOptions[0] && s.rowLine]} accessibilityRole="radio" accessibilityState={{ checked: pay === k }}>
      <View style={[s.radio, pay === k && s.radioOn]} />
      <View style={{ flex: 1 }}>
        <Text style={s.rowT}>{title}</Text><Text style={s.rowS}>{subT}</Text>
        {saves(k) ? <Text style={[s.rowS, { color: C.ok, fontWeight: '600' }]}>{t('saveVsOnline', { amt: rm(onlineExtra) })}</Text> : null}
      </View>
      {saves(k) ? <View style={s.save}><Text style={head(12.5, '#fff', 0.8)}>{t('saveFee', { fee: feeName })}</Text></View>
        : <View style={[s.fee, !free && { backgroundColor: C.paper }]}><Text style={head(12, free ? C.ok : C.sub, 0.8)}>{free ? t('noFee') : feeLabel}</Text></View>}
    </Press>
  );
  const payOptions: Pay[] = [...(how === 'pickup' ? ['pickup' as Pay] : []), 'whatsapp', ...(how === 'deliver' ? ['cod' as Pay] : []), ...(c.onlinePayment ? ['online' as Pay] : [])];

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={{ paddingTop: insets.top + 8, paddingBottom: 24 }} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
        <View style={s.title}>
          <Text style={head(38)}>{t('cart')}</Text><Text style={jp(12)}>{JP.cart}</Text>
          <Press onPress={() => setEditing(!editing)} style={{ marginLeft: 'auto' }} hitSlop={10}><Text style={head(14.5, C.red, 1)}>{editing ? t('done') : t('edit')}</Text></Press>
        </View>
        <Card style={{ marginHorizontal: 16, marginTop: 12 }}>
          {lines.map(({ l, i, p }, n) => {
            const u = l.side === 'LR' ? 2 : 1;
            return (
              <View key={`${l.id}-${l.side}`} style={[s.item, n > 0 && s.rowLine]}>
                <Press onPress={() => router.push(`/product/${p!.id}`)} style={s.th}><Image source={{ uri: p!.image_url }} style={{ width: 52, height: 56, transform: [{ rotate: '-6deg' }] }} contentFit="contain" /></Press>
                <View style={{ flex: 1, minWidth: 0 }}>
                  <Text style={{ fontSize: 13.5, fontWeight: '600', color: C.ink }} numberOfLines={2}>{name(p!)}</Text>
                  {l.side ? <View style={s.var}><Text style={head(11, C.ink, 1)}>{sideLabel(l.side)}</Text></View> : null}
                  <View style={{ marginTop: 6 }}><Money sen={p!.price * u * l.qty} size={20} /></View>
                </View>
                {editing ? (
                  <Press onPress={() => removeLine(i)} style={s.del} accessibilityLabel="Remove"><Icon name="close" size={16} color={C.red} stroke={2.2} /></Press>
                ) : (
                  <View style={s.step}>
                    <Press onPress={() => { tap(); l.qty > 1 ? setQty(i, l.qty - 1) : removeLine(i); }} style={s.sb} accessibilityLabel="−"><Icon name="minus" size={16} color={C.sub} stroke={2} /></Press>
                    <Text style={head(16)}>{l.qty}</Text>
                    <Press onPress={() => { tap(); setQty(i, l.qty + 1); }} style={s.sb} accessibilityLabel="+"><Icon name="plus" size={16} color={C.sub} stroke={2} /></Press>
                  </View>
                )}
              </View>
            );
          })}
        </Card>

        <Section title={t('receive')} jpLabel={JP.receive} />
        <View style={{ flexDirection: 'row', gap: 10, marginHorizontal: 16, marginTop: 10 }}>
          {(['pickup', 'deliver'] as const).map(k => {
            const on = how === k;
            return (
              <Press key={k} onPress={() => { tap(); setHow(k); }} style={[s.recv, on && s.recvOn]} accessibilityRole="radio" accessibilityState={{ checked: on }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 7 }}><Icon name={k === 'pickup' ? 'store' : 'truck'} size={18} stroke={1.9} /><Text style={head(16, C.ink, 0.8)}>{k === 'pickup' ? t('pickup') : t('delivery')}</Text></View>
                <Text style={[{ fontSize: 12, color: C.sub, marginTop: 7 }, on && k === 'pickup' && { color: C.ok, fontWeight: '600' }]} numberOfLines={1}>{k === 'pickup' ? t('pickupSub') : t('deliverySub', { fee: rm(c.shipping.peninsular) })}</Text>
                {on ? <View style={s.tick}><Icon name="check" size={13} color="#fff" stroke={2.8} /></View> : null}
              </Press>
            );
          })}
        </View>

        {how === 'pickup' ? (
          <Card style={{ marginHorizontal: 16, marginTop: 10 }}>
            {c.pickups.map((p, i) => (
              <Press key={p.id} onPress={() => { tap(); setPickupId(p.id); }} style={[s.row, i > 0 && s.rowLine]} accessibilityRole="radio" accessibilityState={{ checked: pickupId === p.id }}>
                <View style={s.ri}><Icon name="pin" size={18} stroke={1.7} /></View>
                <View style={{ flex: 1 }}><Text style={s.rowT}>{p.name}</Text><Text style={s.rowS}>{[p.address, p.hours].filter(Boolean).join(' · ')}</Text>
                  {pickupId === p.id || c.pickups.length === 1 ? <MapButtons links={p} /> : null}</View>
                {c.pickups.length > 1 ? <View style={[s.radio, pickupId === p.id && s.radioOn]} /> : null}
              </Press>
            ))}
          </Card>
        ) : (
          <>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 16, gap: 8, marginTop: 10 }}>
              {c.states.map(st => <Chip key={st} label={st} on={f.state === st} onPress={() => setF({ ...f, state: st })} />)}
            </ScrollView>
            <Card style={{ marginHorizontal: 16, marginTop: 10, padding: 4 }}>
              <TextInput value={f.address} onChangeText={v => setF({ ...f, address: v })} placeholder={t('address')} placeholderTextColor={C.faint} multiline style={[s.input, { minHeight: 64 }]} autoComplete="street-address" />
            </Card>
          </>
        )}

        <Section title={t('contact')} jpLabel={JP.contact} />
        <Card style={{ marginHorizontal: 16, marginTop: 10 }}>
          <TextInput value={f.name} onChangeText={v => setF({ ...f, name: v })} placeholder={t('name')} placeholderTextColor={C.faint} style={s.input} autoComplete="name" textContentType="name" />
          <View style={s.rowLine} />
          <TextInput value={f.phone} onChangeText={v => setF({ ...f, phone: v })} placeholder={t('phone')} placeholderTextColor={C.faint} style={s.input} keyboardType="phone-pad" autoComplete="tel" textContentType="telephoneNumber" />
          <View style={s.rowLine} />
          <TextInput value={f.email} onChangeText={v => setF({ ...f, email: v })} placeholder={t('email')} placeholderTextColor={C.faint} style={s.input} keyboardType="email-address" autoCapitalize="none" autoComplete="email" />
          <View style={s.rowLine} />
          <TextInput value={f.note} onChangeText={v => setF({ ...f, note: v })} placeholder={t('note')} placeholderTextColor={C.faint} style={s.input} />
        </Card>

        <Section title={t('payment')} jpLabel={JP.payment} />
        <Card style={{ marginHorizontal: 16, marginTop: 10 }}>
          {payOptions.map(k => <PayRow key={k} k={k} free={k !== 'online'}
            title={k === 'pickup' ? t('payPickup') : k === 'whatsapp' ? t('payBank') : k === 'cod' ? t('payCod') : t('payOnline')}
            subT={k === 'pickup' ? t('payPickupSub') : k === 'whatsapp' ? t('payBankSub') : k === 'cod' ? t('payCodSub') : t('payOnlineSub')} />)}
        </Card>

        <View style={s.sum}>
          <View style={s.sumRow}><Text style={s.sumL}>{t('subtotal')}</Text><Text style={s.sumV}>{rm(sub)}</Text></View>
          <View style={s.sumRow}><Text style={s.sumL}>{t('deliveryFee')}</Text><Text style={s.sumV}>{ship ? rm(ship) : t('free')}</Text></View>
          {fee ? <View style={s.sumRow}><Text style={s.sumL}>{t('onlineFee')}</Text><Text style={s.sumV}>{rm(fee)}</Text></View> : null}
          {saved ? <View style={s.sumRow}><Text style={[s.sumL, { color: C.ok }]}>{t('youSave')}{c.membership.pct && c.membership.tier ? ` · ${c.membership.tier.name} −${c.membership.pct}%` : ''}</Text><Text style={[s.sumV, { color: C.ok, fontWeight: '600' }]}>{rm(saved)}</Text></View> : null}
        </View>
        {err ? <Text style={s.err}>{err}</Text> : null}
      </ScrollView>

      <View style={s.bar}>
        <View style={{ flex: 1 }}>
          <Text style={head(11, C.sub, 1.4)}>{t('total')} · {t('items', { n: count })}</Text>
          <View style={{ marginTop: 4 }}><Money sen={sub + ship + fee} size={30} /></View>
        </View>
        <SkewButton label={busy ? t('placing') : t('placeOrder')} disabled={busy} onPress={place} width={196} />
      </View>
    </KeyboardAvoidingView>
  );
}

const s = StyleSheet.create({
  title: { flexDirection: 'row', alignItems: 'baseline', gap: 9, paddingHorizontal: 18 },
  item: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 14, paddingVertical: 12 },
  th: { width: 64, height: 64, borderRadius: 12, backgroundColor: C.tile, alignItems: 'center', justifyContent: 'center' },
  var: { alignSelf: 'flex-start', marginTop: 5, backgroundColor: C.paper, paddingHorizontal: 7, paddingVertical: 4, borderRadius: 4 },
  step: { flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderColor: C.line, borderRadius: 11, height: 34, alignSelf: 'flex-end' },
  sb: { width: 30, height: 34, alignItems: 'center', justifyContent: 'center' },
  del: { width: 36, height: 36, borderRadius: 18, backgroundColor: C.blush, alignItems: 'center', justifyContent: 'center' },
  recv: { flex: 1, minHeight: 66, borderWidth: 1, borderColor: C.line, backgroundColor: '#fff', borderRadius: 14, padding: 12, overflow: 'hidden' },
  recvOn: { borderWidth: 2, borderColor: C.ink },
  tick: { position: 'absolute', right: 0, top: 0, width: 24, height: 22, backgroundColor: C.red, alignItems: 'center', justifyContent: 'center', borderBottomLeftRadius: 10 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 14, paddingVertical: 12 },
  rowLine: { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: C.line },
  rowT: { fontSize: 14, fontWeight: '600', color: C.ink },
  rowS: { fontSize: 12, color: C.sub, marginTop: 2 },
  ri: { width: 34, height: 34, borderRadius: 10, backgroundColor: C.paper, alignItems: 'center', justifyContent: 'center' },
  radio: { width: 22, height: 22, borderRadius: 11, borderWidth: 1.6, borderColor: '#C9C8C2' },
  radioOn: { borderWidth: 6.5, borderColor: C.red },
  fee: { backgroundColor: C.okBg, paddingHorizontal: 7, paddingVertical: 5, borderRadius: 5 },
  save: { backgroundColor: C.ok, paddingHorizontal: 8, paddingVertical: 5, borderRadius: 5, transform: [{ skewX: '-8deg' }] },
  input: { fontSize: 15, color: C.ink, paddingHorizontal: 14, paddingVertical: 13 },
  sum: { marginHorizontal: 18, marginTop: 18, gap: 8 },
  sumRow: { flexDirection: 'row', justifyContent: 'space-between' },
  sumL: { fontSize: 14, color: C.sub }, sumV: { fontSize: 14, color: C.ink, fontWeight: '500' },
  err: { color: C.red, marginHorizontal: 18, marginTop: 12, fontSize: 13.5 },
  bar: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 16, paddingVertical: 12, backgroundColor: '#fff', borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: C.line },
});
