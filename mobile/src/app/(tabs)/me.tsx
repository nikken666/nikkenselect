import React, { useCallback, useState } from 'react';
import { Linking, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import Constants from 'expo-constants';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useApp } from '../../lib/store';
import { API, call, OrderSummary } from '../../lib/api';
import { C, head, jp } from '../../lib/theme';
import { JP } from '../../lib/jp';
import { rm } from '../../lib/format';
import { Icon } from '../../components/Icon';
import { Card, Press, Segmented, SkewButton } from '../../components/UI';
import { MemberCard } from '../../components/Member';
import type { Lang } from '../../lib/i18n';

export default function Me() {
  const { t, lang, setLang, catalog, token, setToken, orders } = useApp();
  const insets = useSafeAreaInsets();
  const [status, setStatus] = useState<Record<string, OrderSummary>>({});
  const [refreshing, setRefreshing] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const account = catalog?.account;
  const deleteAccount = async () => {
    if (!confirmDelete) { setConfirmDelete(true); setTimeout(() => setConfirmDelete(false), 5000); return; }
    try { await call('/api/app/trade/delete', { token, body: {} }); } catch { /* signed out below either way */ }
    setConfirmDelete(false); setToken(null);
  };

  const [mine, setMine] = useState<(OrderSummary & { token: string })[]>([]);
  const refresh = useCallback(async () => {
    try {
      if (token) setMine((await call<{ orders: (OrderSummary & { token: string })[] }>('/api/app/me/orders', { token })).orders);
      else setMine([]);
      if (orders.length) {
        const r = await call<{ orders: OrderSummary[] }>(`/api/app/orders?o=${encodeURIComponent(orders.map(o => `${o.no}.${o.t}`).join(','))}`);
        setStatus(Object.fromEntries(r.orders.map(o => [o.no, o])));
      }
    } catch { /* keep the last known status */ }
  }, [orders, token]);
  // orders on this phone plus orders placed while signed in on any phone
  const list = [...orders.map(o => ({ no: o.no, t: o.t, at: o.at, total: o.total })),
    ...mine.filter(m => !orders.some(o => o.no === m.no)).map(m => ({ no: m.no, t: m.token, at: m.created_at, total: m.total }))]
    .sort((a, b) => +new Date(b.at) - +new Date(a.at));
  const statusOf = (no: string) => status[no] || mine.find(m => m.no === no);
  useFocusEffect(useCallback(() => { refresh(); }, [refresh]));

  const wa = (catalog?.whatsapp || '').replace(/\D/g, '');
  return (
    <ScrollView contentContainerStyle={{ paddingTop: insets.top + 8, paddingBottom: 32 }} showsVerticalScrollIndicator={false}
      refreshControl={<RefreshControl refreshing={refreshing} tintColor={C.red} onRefresh={async () => { setRefreshing(true); await refresh(); setRefreshing(false); }} />}>
      <View style={s.title}><Text style={head(38)}>{t('me')}</Text><Text style={jp(12)}>{JP.account}</Text></View>

      <Card style={{ marginHorizontal: 16, marginTop: 14, padding: 16, gap: 10 }}>
        {token && account ? <>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}><Icon name={account.kind === 'retail' ? 'user' : 'store'} size={20} /><Text style={head(18, C.ink, 0.6)}>{t('welcome', { name: account.kind === 'retail' ? account.name : account.company })}</Text></View>
          <Text style={{ fontSize: 13, color: C.sub }}>{account.phone}{account.email ? ` · ${account.email}` : ''}</Text>
          <View style={[s.pill, account.kind === 'retail' ? {} : account.status === 'approved' ? { backgroundColor: C.okBg } : { backgroundColor: '#FFF4DC' }]}>
            <Text style={head(12.5, account.kind === 'retail' ? C.ink : account.status === 'approved' ? C.ok : '#9A6400', 1)}>
              {account.kind === 'retail' ? t('kindRetail') : account.status === 'approved' ? (account.kind === 'shop' ? t('kindShop') : t('kindWorkshop')) : `${account.kind === 'shop' ? t('partsShop') : t('workshop')} · ${t('pending')}`}</Text>
          </View>
          <Press onPress={() => setToken(null)} style={{ flexDirection: 'row', alignItems: 'center', gap: 6, alignSelf: 'flex-start', paddingVertical: 4 }}>
            <Icon name="logout" size={17} color={C.sub} /><Text style={{ color: C.sub, fontSize: 13.5 }}>{t('logout')}</Text>
          </Press>
          <Press onPress={deleteAccount} style={{ alignSelf: 'flex-start', paddingVertical: 4 }}>
            <Text style={{ color: C.red, fontSize: 13 }}>{confirmDelete ? t('deleteConfirm') : t('deleteAccount')}</Text>
          </Press>
        </> : <>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}><Icon name="user" size={20} /><Text style={head(18, C.ink, 0.6)}>{t('accountTitle')}</Text></View>
          <Text style={{ fontSize: 13.5, color: C.sub, lineHeight: 19 }}>{t('accountSub')}</Text>
          <View style={{ flexDirection: 'row', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
            <SkewButton label={t('signUpOrLogin')} color={C.ink} height={42} width={210} onPress={() => router.push('/account')} style={{ marginLeft: -4 }} />
            <Press onPress={() => router.push({ pathname: '/account', params: { mode: 'apply', kind: 'trade' } })} hitSlop={6}><Text style={{ color: C.red, fontSize: 13, fontWeight: '600' }}>{t('applyTrade')}</Text></Press>
          </View>
        </>}
      </Card>

      {catalog?.membership?.member ? (
        <Press onPress={() => router.push('/member')} accessibilityLabel={t('membership')}><MemberCard m={catalog.membership} /></Press>
      ) : catalog?.membership?.tiers?.length ? (
        <Press onPress={() => router.push('/member')} style={s.contact}>
          <Icon name="shield" size={20} /><View style={{ flex: 1 }}><Text style={s.rowT}>{t('membership')}</Text><Text style={{ fontSize: 12.5, color: C.sub }}>{t('memberOnly')}</Text></View><Icon name="chevR" size={18} color={C.faint} />
        </Press>
      ) : null}

      <View style={s.sec}><View style={s.bar} /><Text style={head(17, C.ink, 1)}>{t('myOrders')}</Text><Text style={jp(10.5)}>{JP.orders}</Text></View>
      <Card style={{ marginHorizontal: 16, marginTop: 10 }}>
        {list.length ? list.map((o, i) => {
          const st = statusOf(o.no);
          return (
            <Press key={o.no} onPress={() => router.push({ pathname: '/order/[no]', params: { no: o.no, t: o.t } })} style={[s.row, i > 0 && s.rowLine]}>
              <View style={{ flex: 1 }}>
                <Text style={head(16, C.ink, 0.6)}>{o.no}</Text>
                <Text style={{ fontSize: 12, color: C.sub, marginTop: 3 }}>{new Date(o.at).toLocaleDateString('en-MY')} · {rm(o.total)}</Text>
              </View>
              {st ? <View style={[s.pill, st.status === 'ready' || st.status === 'shipped' ? { backgroundColor: C.red } : st.status === 'completed' ? { backgroundColor: C.okBg } : {}]}>
                <Text style={head(12, st.status === 'ready' || st.status === 'shipped' ? '#fff' : st.status === 'completed' ? C.ok : C.ink, 0.8)}>{t(`status_${st.status}` as any)}</Text>
              </View> : null}
              <Icon name="chevR" size={18} color={C.faint} />
            </Press>
          );
        }) : <Text style={{ color: C.sub, padding: 16 }}>{t('noOrders')}</Text>}
      </Card>

      <View style={s.sec}><View style={s.bar} /><Text style={head(17, C.ink, 1)}>{t('language')}</Text><Text style={jp(10.5)}>{JP.language}</Text></View>
      <Segmented<Lang> value={lang} onChange={setLang} style={{ marginHorizontal: 16, marginTop: 10 }}
        options={[{ value: 'en', label: 'English' }, { value: 'zh', label: '中文' }, { value: 'ms', label: 'BM' }]} />

      {wa ? (
        <Press onPress={() => Linking.openURL(`https://wa.me/${wa}`)} style={[s.contact]}>
          <Icon name="chat" size={20} /><View style={{ flex: 1 }}><Text style={s.rowT}>{t('contactUs')}</Text><Text style={{ fontSize: 12.5, color: C.sub }}>WhatsApp {catalog?.whatsapp}</Text></View><Icon name="chevR" size={18} color={C.faint} />
        </Press>
      ) : null}

      <Press onPress={() => Linking.openURL(`${API}/privacy`)} style={{ alignSelf: 'center', marginTop: 18, padding: 6 }}><Text style={{ color: C.sub, fontSize: 13, textDecorationLine: 'underline' }}>{t('privacy')}</Text></Press>
      <Text style={s.foot}>{t('operated')}</Text>
      <Text style={[s.foot, { marginTop: 4 }]}>v{Constants.expoConfig?.version}</Text>
    </ScrollView>
  );
}

const s = StyleSheet.create({
  title: { flexDirection: 'row', alignItems: 'baseline', gap: 9, paddingHorizontal: 18 },
  sec: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 18, marginTop: 22 },
  bar: { width: 4, height: 15, backgroundColor: C.red, transform: [{ skewX: '-20deg' }] },
  pill: { alignSelf: 'flex-start', backgroundColor: C.paper, paddingHorizontal: 8, paddingVertical: 5, borderRadius: 5 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 14, paddingVertical: 13 },
  rowLine: { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: C.line },
  rowT: { fontSize: 14.5, fontWeight: '600', color: C.ink },
  contact: { marginHorizontal: 16, marginTop: 18, flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14, backgroundColor: C.card, borderRadius: 18, borderWidth: 1, borderColor: C.line },
  foot: { marginHorizontal: 24, marginTop: 22, fontSize: 11.5, color: C.faint, textAlign: 'center', lineHeight: 16 },
});
