import React, { useCallback, useState } from 'react';
import { ActivityIndicator, Linking, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import * as Clipboard from 'expo-clipboard';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useApp } from '../../lib/store';
import { API, call, OrderDetail } from '../../lib/api';
import * as WebBrowser from 'expo-web-browser';
import { C, head, jp } from '../../lib/theme';
import { JP } from '../../lib/jp';
import { rm } from '../../lib/format';
import { Icon } from '../../components/Icon';
import { Hanko } from '../../components/Brand';
import { Card, Press, SkewButton } from '../../components/UI';
import { BankPay } from '../../components/BankPay';
import { orderAgain } from '../../lib/reorder';
import { MapButtons } from '../../components/MapButtons';

const STEPS_PICKUP = ['new', 'confirmed', 'ready', 'completed'];
const STEPS_DELIVER = ['new', 'confirmed', 'shipped', 'completed'];

export default function OrderScreen() {
  const { no, t: tok, fresh } = useLocalSearchParams<{ no: string; t: string; fresh?: string }>();
  const { t, catalog, addLine } = useApp();
  const insets = useSafeAreaInsets();
  const [o, setO] = useState<OrderDetail | null>(null);
  const [err, setErr] = useState(false);
  const [copied, setCopied] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    try { setO(await call<OrderDetail>(`/api/app/orders/${encodeURIComponent(no)}?t=${encodeURIComponent(tok)}`)); setErr(false); } catch { setErr(true); }
  }, [no, tok]);
  useFocusEffect(useCallback(() => { load(); }, [load]));

  const back = () => (router.canGoBack() ? router.back() : router.replace('/'));
  const sideLabel = (sd: string) => (sd === 'L' ? t('left') : sd === 'R' ? t('right') : sd === 'LR' ? t('pairLR') : '');
  const steps = o?.fulfilment === 'deliver' ? STEPS_DELIVER : STEPS_PICKUP;
  const at = o ? (o.status === 'cancelled' ? -1 : steps.indexOf(o.status)) : 0;
  const wa = (o?.whatsapp || '').replace(/\D/g, '');
  const open = !!o && o.pay_status !== 'paid' && o.status !== 'cancelled';
  const bankOpen = open && o!.payment === 'whatsapp';
  // what the customer does next (bank transfer has its own card above)
  const next = !open || bankOpen ? null : o!.payment === 'pickup' ? 'nextStepPickup' : o!.payment === 'cod' ? 'nextStepCod' : o!.payment === 'online' ? 'nextStepOnline' : 'nextStep';

  return (
    <View style={{ flex: 1, backgroundColor: C.paper }}>
      <View style={[s.nav, { paddingTop: insets.top + 6 }]}>
        <Press onPress={back} style={s.cb} accessibilityLabel="Back"><Icon name="back" size={20} stroke={2} /></Press>
        <Text style={head(17, C.ink, 1)}>{t('orderNo')} {no}</Text>
        <View style={{ width: 40 }} />
      </View>
      {!o ? (
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: 14 }}>
          {err ? <><Text style={{ color: C.sub }}>{t('offline')}</Text><SkewButton label={t('retry')} onPress={load} width={160} height={42} /></> : <ActivityIndicator color={C.red} />}
        </View>
      ) : (
        <ScrollView contentContainerStyle={{ paddingBottom: insets.bottom + 28 }} showsVerticalScrollIndicator={false}
          refreshControl={<RefreshControl refreshing={refreshing} tintColor={C.red} onRefresh={async () => { setRefreshing(true); await load(); setRefreshing(false); }} />}>
          <View style={s.hero}>
            <Hanko size={74} text={JP.received} label="ORDER" />
            <View style={{ flex: 1 }}>
              <Text style={head(30)}>{fresh ? t('orderPlaced') : t(`status_${o.status}` as any)}</Text>
              <Text style={[jp(11.5), { marginTop: 4 }]}>{JP.thanks}</Text>
              <View style={[s.pay, o.pay_status === 'paid' && { backgroundColor: C.okBg }]}>
                <Text style={head(12.5, o.pay_status === 'paid' ? C.ok : '#9A6400', 1)}>{o.pay_status === 'paid' ? t('paid') : o.receipt_url && o.status !== 'cancelled' ? t('checking') : t('unpaid')}</Text>
              </View>
            </View>
          </View>

          <Card style={{ marginHorizontal: 16, padding: 16 }}>
            <Text style={head(15, C.ink, 1)}>{t('progress')}</Text>
            {o.status === 'cancelled' ? <Text style={[head(18, C.red), { marginTop: 10 }]}>{t('status_cancelled')}</Text> : (
              <View style={{ flexDirection: 'row', marginTop: 14 }}>
                {steps.map((st, i) => (
                  <View key={st} style={{ flex: 1, alignItems: 'center' }}>
                    <View style={{ flexDirection: 'row', alignItems: 'center', width: '100%' }}>
                      <View style={[s.line, { opacity: i === 0 ? 0 : 1 }, i <= at && { backgroundColor: C.red }]} />
                      <View style={[s.dot, i <= at && { backgroundColor: C.red, borderColor: C.red }]}>{i <= at ? <Icon name="check" size={12} color="#fff" stroke={3} /> : null}</View>
                      <View style={[s.line, { opacity: i === steps.length - 1 ? 0 : 1 }, i < at && { backgroundColor: C.red }]} />
                    </View>
                    <Text style={[head(11.5, i <= at ? C.ink : C.faint, 0.6), { marginTop: 7, textAlign: 'center' }]}>{t(`status_${st}` as any)}</Text>
                  </View>
                ))}
              </View>
            )}
          </Card>

          {bankOpen ? <BankPay o={o} no={no} tok={tok} onUploaded={load} /> : null}

          <Card style={{ marginHorizontal: 16, marginTop: 12 }}>
            {o.items.map((i, n) => (
              <View key={n} style={[s.row, n > 0 && s.rowLine]}>
                <View style={{ flex: 1 }}>
                  <Text style={{ fontSize: 14, fontWeight: '600', color: C.ink }}>{i.name}</Text>
                  <Text style={{ fontSize: 12, color: C.sub, marginTop: 2 }}>{i.side ? `${sideLabel(i.side)} · ` : ''}{i.qty} × {rm(i.unit_price)}</Text>
                </View>
                <Text style={head(17)}>{rm(i.line_total)}</Text>
              </View>
            ))}
            <View style={[s.rowLine, { padding: 14, gap: 6 }]}>
              <View style={s.sumRow}><Text style={s.sumL}>{t('subtotal')}</Text><Text style={s.sumV}>{rm(o.subtotal)}</Text></View>
              <View style={s.sumRow}><Text style={s.sumL}>{t('deliveryFee')}</Text><Text style={s.sumV}>{o.shipping ? rm(o.shipping) : t('free')}</Text></View>
              {o.fee ? <View style={s.sumRow}><Text style={s.sumL}>{t('onlineFee')}</Text><Text style={s.sumV}>{rm(o.fee)}</Text></View> : null}
              {o.discount ? <View style={s.sumRow}><Text style={[s.sumL, { color: C.ok }]}>{t('youSave')} · {o.tier_name}</Text><Text style={[s.sumV, { color: C.ok }]}>{rm(o.discount)}</Text></View> : null}
              <View style={[s.sumRow, { marginTop: 4 }]}><Text style={head(18)}>{t('total')}</Text><Text style={head(24)}>{rm(o.total)}</Text></View>
            </View>
          </Card>

          <Card style={{ marginHorizontal: 16, marginTop: 12 }}>
            <View style={[s.row, { alignItems: 'flex-start' }]}>
              <View style={{ marginTop: 2 }}><Icon name={o.fulfilment === 'pickup' ? 'store' : 'truck'} size={20} /></View>
              <View style={{ flex: 1 }}>
                <Text style={{ fontSize: 12, color: C.sub }}>{o.fulfilment === 'pickup' ? t('pickupAt') : t('deliverTo')}</Text>
                <Text style={{ fontSize: 14, fontWeight: '600', color: C.ink, marginTop: 2 }}>{o.pickup ? o.pickup.name : `${o.address}, ${o.state}`}</Text>
                {o.pickup ? <Text style={{ fontSize: 12.5, color: C.sub, marginTop: 2 }}>{[o.pickup.address, o.pickup.hours].filter(Boolean).join(' · ')}</Text> : null}
                {o.pickup && o.status !== 'completed' && o.status !== 'cancelled' ? <MapButtons links={o.pickup} /> : null}
              </View>
            </View>
          </Card>

          {next ? <Text style={{ marginHorizontal: 18, marginTop: 16, color: C.sub, fontSize: 13.5, lineHeight: 19 }}>{t(next)}</Text> : null}
          <View style={{ marginHorizontal: 12, marginTop: 12, gap: 10 }}>
            {wa ? <SkewButton label={t('sendWa')} icon={<Icon name="chat" size={19} color="#fff" stroke={1.9} />} onPress={() => Linking.openURL(`https://wa.me/${wa}?text=${encodeURIComponent(o.message)}`)} /> : null}
            <SkewButton label={t('orderAgain')} color={C.ink} height={44} icon={<Icon name="bag" size={17} color="#fff" stroke={1.9} />}
              onPress={() => { const r = orderAgain(o.items.map(i => ({ product_id: i.product_id, side: i.side, qty: i.qty })), catalog!, addLine); if (r.added) router.navigate('/cart'); }} />
            <SkewButton label={t('invoice')} color={C.ink} height={44} icon={<Icon name="receipt" size={17} color="#fff" stroke={1.9} />}
              onPress={() => WebBrowser.openBrowserAsync(`${API}/api/orders/${encodeURIComponent(no)}/invoice?t=${encodeURIComponent(tok)}`).catch(() => {})} />
            <SkewButton label={copied ? t('copied') : t('copy')} color={C.ink} height={44} icon={<Icon name="copy" size={17} color="#fff" stroke={1.9} />}
              onPress={async () => { await Clipboard.setStringAsync(o.message).catch(() => {}); setCopied(true); setTimeout(() => setCopied(false), 1500); }} />
          </View>

          <Press onPress={() => router.navigate('/')} style={{ alignSelf: 'center', marginTop: 20, padding: 8 }}><Text style={head(14, C.red, 1)}>{t('backShop')} →</Text></Press>
        </ScrollView>
      )}
    </View>
  );
}

const s = StyleSheet.create({
  nav: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, paddingBottom: 8 },
  cb: { width: 44, height: 44, borderRadius: 22, backgroundColor: C.card, borderWidth: 1, borderColor: C.line, alignItems: 'center', justifyContent: 'center' },
  hero: { flexDirection: 'row', alignItems: 'center', gap: 16, paddingHorizontal: 20, paddingVertical: 16 },
  pay: { alignSelf: 'flex-start', marginTop: 8, backgroundColor: '#FFF4DC', paddingHorizontal: 8, paddingVertical: 5, borderRadius: 5 },
  line: { flex: 1, height: 2, backgroundColor: C.line },
  dot: { width: 22, height: 22, borderRadius: 11, borderWidth: 2, borderColor: C.line, backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center' },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 14, paddingVertical: 12 },
  rowLine: { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: C.line },
  sumRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline' },
  sumL: { fontSize: 13.5, color: C.sub }, sumV: { fontSize: 13.5, color: C.ink },
});
