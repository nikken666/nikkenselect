import React, { useMemo, useRef, useState } from 'react';
import { View } from 'react-native';
import { Image } from 'expo-image';
import { router } from 'expo-router';
import * as WebBrowser from 'expo-web-browser';
import { ActionBar } from '../../../components/ActionBar';
import { MapButtons } from '../../../components/MapButtons';
import { NeedsCatalog, Page } from '../../../components/Page';
import { StateRow } from '../../../components/StateRow';
import { SwipeRow } from '../../../components/SwipeRow';
import { Money, Txt } from '../../../components/Txt';
import { Empty, Field, Group, IconButton, Press, Row, Stepper, Sums, Tag, type InputRef } from '../../../components/UI';
import { ApiError, call, type Product } from '../../../lib/api';
import { success, tap, warn } from '../../../lib/feel';
import { rm } from '../../../lib/format';
import { getPushToken } from '../../../lib/push';
import { useApp, type Line } from '../../../lib/store';
import { R, round, S, useTheme } from '../../../lib/theme';

const EAST = ['Sabah', 'Sarawak', 'Labuan'];
type Pay = 'pickup' | 'whatsapp' | 'cod' | 'online';

export default function Cart() {
  const { t } = useApp();
  return <NeedsCatalog title={t('cart')} large tab><Inner /></NeedsCatalog>;
}

function CartRow({ p, l, i, editing }: { p: Product; l: Line; i: number; editing: boolean; inset?: number }) {
  const T = useTheme(), { t, name, setQty, removeLine } = useApp();
  const open = () => router.push(`/product/${p.id}`);
  const side = l.side === 'L' ? t('left') : l.side === 'R' ? t('right') : l.side === 'LR' ? t('pairLR') : '';
  return (
    <SwipeRow onRemove={() => removeLine(i)} name={name(p)}>
      <View style={{ flexDirection: T.big ? 'column' : 'row', gap: S.m, padding: S.l }}>
        <Press onPress={open} accessible={false} tabIndex={-1} style={[round(R.inner), { width: 68, height: 68, backgroundColor: T.C.photoIn, alignItems: 'center', justifyContent: 'center' }]}>
          <Image source={{ uri: p.image_url }} style={{ width: '88%', height: '88%' }} contentFit="contain" />
        </Press>
        <View style={{ flex: 1, gap: S.s }}>
          <Press onPress={open} accessibilityLabel={[name(p), side].filter(Boolean).join(', ')}>
            <Txt s="headline" lines={2}>{name(p)}</Txt>
            {side ? <Txt s="subhead" c="label2">{side}</Txt> : null}
          </Press>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: S.s, minHeight: 40 }}>
            <Money sen={p.price * (l.side === 'LR' ? 2 : 1) * l.qty} />
            {editing ? <IconButton icon="trash" size={40} label={`${t('remove')}: ${name(p)}`} onPress={() => { tap(); removeLine(i); }} />
              : <Stepper min={0} value={l.qty} name={name(p)} onChange={q => (q > 0 ? setQty(i, q) : removeLine(i))} />}
          </View>
        </View>
      </View>
    </SwipeRow>
  );
}

function Inner() {
  const T = useTheme(), { catalog, t, cart, contact, setContact, token, lang, saveOrder, clearCart } = useApp();
  const c = catalog!, acc = c.account;
  const [how, setHow] = useState<'pickup' | 'deliver'>('pickup');
  const [pickupId, setPickupId] = useState<number>(c.pickups[0]?.id ?? 0);
  const [pay, setPay] = useState<Pay>('pickup');
  const [err, setErr] = useState<'' | 'needContact' | 'needAddress' | 'orderFailed'>('');
  const [busy, setBusy] = useState(false), [editing, setEditing] = useState(false);
  const nameR = useRef<InputRef>(null), phoneR = useRef<InputRef>(null), emailR = useRef<InputRef>(null), noteR = useRef<InputRef>(null), addressR = useRef<InputRef>(null);

  // what the customer typed wins; then the details of the last order on this phone; then the signed-in account
  const [typed, setTyped] = useState<Partial<typeof contact & { note: string }>>({});
  const f = {
    name: typed.name ?? (contact.name || (acc && acc.kind !== 'retail' ? acc.company || acc.name : acc?.name) || ''),
    phone: typed.phone ?? (contact.phone || acc?.phone || ''),
    email: typed.email ?? (contact.email || acc?.email || ''),
    address: typed.address ?? (contact.address || acc?.address || ''),
    state: typed.state ?? ((!contact.address && acc?.state) || contact.state || 'Selangor'), // the state goes with the address it belongs to
    note: typed.note ?? '',
  };
  const set = (k: keyof typeof f) => (v: string) => { setErr(''); setTyped(x => ({ ...x, [k]: v })); };
  const choose = (k: 'pickup' | 'deliver') => {
    tap(); setErr(''); setHow(k);
    const ok: Pay[] = k === 'pickup' ? ['pickup', 'whatsapp', 'online'] : ['whatsapp', 'cod', 'online'];
    if (!ok.includes(pay)) setPay(k === 'pickup' ? 'pickup' : 'whatsapp');
  };

  const lines = useMemo(() => cart.map((l, i) => ({ l, i, p: c.products.find(p => p.id === l.id)! })).filter(x => x.p), [cart, c.products]);
  const units = (l: Line) => (l.side === 'LR' ? 2 : 1) * l.qty;
  const sub = lines.reduce((a, { l, p }) => a + p.price * units(l), 0);
  const saved = lines.reduce((a, { l, p }) => a + Math.max(0, p.retail_price - p.price) * units(l), 0);
  const ship = how !== 'deliver' ? 0 : c.shipping.freeOver > 0 && sub >= c.shipping.freeOver ? 0 : EAST.includes(f.state) ? c.shipping.east : c.shipping.peninsular;
  const extra = Math.round((sub + ship) * c.onlineFee.pct / 100) + c.onlineFee.fixed; // what paying online adds
  const fee = pay === 'online' ? extra : 0;
  const count = lines.reduce((a, { l }) => a + l.qty, 0);
  const pct = c.onlineFee.pct ? `${c.onlineFee.pct}%` : '', fixed = c.onlineFee.fixed ? rm(c.onlineFee.fixed) : '', feeName = [pct, fixed].filter(Boolean).join(' + ');
  // pickup and bank transfer save exactly what an online payment would cost
  const saves = (k: Pay) => c.onlinePayment && !!feeName && extra > 0 && (k === 'pickup' || k === 'whatsapp');

  if (!lines.length) return <Page title={t('cart')} large tab><Empty icon="bag" title={t('emptyCart')} text={t('emptyCartSub')} action={t('browse')} onAction={() => router.navigate('/parts')} /></Page>;

  const place = async () => {
    setErr('');
    const missing = !f.name.trim() ? nameR : !f.phone.trim() ? phoneR : null;
    if (missing) { warn(); setErr('needContact'); missing.current?.focus(); return; }
    if (how === 'deliver' && (!f.address.trim() || !f.state)) { warn(); setErr('needAddress'); addressR.current?.focus(); return; }
    setBusy(true);
    setContact({ name: f.name, phone: f.phone, email: f.email, address: f.address, state: f.state });
    try {
      const pushToken = await getPushToken();
      const r = await call<{ no: string; token: string; total: number; payUrl?: string }>('/api/orders', {
        token, body: { items: cart.map(l => ({ id: l.id, side: l.side, qty: l.qty })), name: f.name, phone: f.phone, email: f.email, note: f.note,
          fulfilment: how, pickupId, address: f.address, state: f.state, payment: pay, lang, source: 'app', pushToken },
      });
      success();
      saveOrder({ no: r.no, t: r.token, total: r.total, at: new Date().toISOString() });
      clearCart();
      setTyped({}); // the note belongs to this order only
      if (r.payUrl) await WebBrowser.openBrowserAsync(r.payUrl).catch(() => {});
      router.push({ pathname: '/order/[no]', params: { no: r.no, t: r.token, fresh: '1' } });
    } catch (e) {
      warn(); setErr(e instanceof ApiError && e.code === 'missing_address' ? 'needAddress' : 'orderFailed');
    } finally { setBusy(false); }
  };

  const payOptions: Pay[] = [...(how === 'pickup' ? ['pickup' as Pay] : []), 'whatsapp', ...(how === 'deliver' ? ['cod' as Pay] : []), ...(c.onlinePayment ? ['online' as Pay] : [])];
  const PAY = { pickup: ['payPickup', 'payPickupSub'], whatsapp: ['payBank', 'payBankSub'], cod: ['payCod', 'payCodSub'], online: ['payOnline', 'payOnlineSub'] } as const;
  return (
    <Page title={t('cart')} large tab actions={[{ text: true, icon: 'trash', label: t(editing ? 'done' : 'edit'), onPress: () => { tap(); setEditing(!editing); } }]}
      bar={<ActionBar note={`${t('total')} · ${t(count === 1 ? 'item1' : 'items', { n: count })}`} sen={sub + ship + fee} label={t(busy ? 'placing' : 'placeOrder')} busy={busy} onPress={place} error={err ? t(err) : undefined} />}>
      <Group style={{ marginTop: S.s }}>{lines.map(({ l, i, p }) => <CartRow key={`${l.id}-${l.side}`} p={p} l={l} i={i} editing={editing} inset={T.big ? S.l : S.l + 68 + S.m} />)}</Group>

      <Group title={t('receive')}>
        <Row icon="store" title={t('pickup')} sub={t('pickupSub')} check={how === 'pickup'} onPress={() => choose('pickup')} />
        <Row icon="truck" title={t('delivery')} sub={t('deliverySub', { fee: rm(c.shipping.peninsular) })} check={how === 'deliver'} onPress={() => choose('deliver')} />
      </Group>

      {how === 'pickup' ? (
        <Group title={t('pickupPoint')}>
          {c.pickups.map(p => (
            <View key={p.id}>
              <Row title={p.name} sub={[p.address, p.hours].filter(Boolean).join('\n')} {...(c.pickups.length > 1 ? { check: pickupId === p.id, onPress: () => { tap(); setPickupId(p.id); } } : {})} />
              {pickupId === p.id ? <MapButtons links={p} style={{ paddingHorizontal: S.l, paddingBottom: S.l, paddingTop: S.xs }} /> : null}
            </View>
          ))}
        </Group>
      ) : (
        <Group title={t('deliverTo')}>
          <Field ref={addressR} label={t('address')} value={f.address} onChangeText={set('address')} multiline error={err === 'needAddress'} autoComplete="street-address" textContentType="fullStreetAddress" />
          <StateRow value={f.state} states={c.states} onChange={set('state')} />
        </Group>
      )}

      <Group title={t('contact')}>
        <Field ref={nameR} label={t('name')} value={f.name} onChangeText={set('name')} error={err === 'needContact' && !f.name.trim()} autoComplete="name" textContentType="name" autoCapitalize="words" returnKeyType="next" submitBehavior="submit" onSubmitEditing={() => phoneR.current?.focus()} />
        <Field ref={phoneR} label={t('phone')} value={f.phone} onChangeText={set('phone')} error={err === 'needContact' && !f.phone.trim()} keyboardType="phone-pad" autoComplete="tel" textContentType="telephoneNumber" returnKeyType="next" submitBehavior="submit" onSubmitEditing={() => emailR.current?.focus()} />
        <Field ref={emailR} label={t('email')} value={f.email} onChangeText={set('email')} keyboardType="email-address" autoCapitalize="none" autoComplete="email" textContentType="emailAddress" returnKeyType="next" submitBehavior="submit" onSubmitEditing={() => noteR.current?.focus()} />
        <Field ref={noteR} label={t('note')} value={f.note} onChangeText={set('note')} returnKeyType="done" />
      </Group>

      <Group title={t('payment')}>
        {payOptions.map(k => (
          <Row key={k} title={t(PAY[k][0])} sub={t(PAY[k][1])} check={pay === k} onPress={() => { tap(); setPay(k); }}
            label={[t(PAY[k][0]), t(PAY[k][1]), k === 'online' ? `+ ${feeName}` : saves(k) ? t('saveVsOnline', { amt: rm(extra) }) : t('noFee')].join(', ')}>
            <View style={{ marginTop: S.xs }}><Tag tone={k === 'online' ? 'gray' : 'ok'} label={k === 'online' ? `+ ${feeName}` : saves(k) ? t('saveVsOnline', { amt: rm(extra) }) : t('noFee')} /></View>
          </Row>
        ))}
      </Group>

      <Group>
        <Sums rows={[
          { label: t('subtotal'), value: rm(sub) }, { label: t('deliveryFee'), value: ship ? rm(ship) : t('free') }, ...(fee ? [{ label: t('onlineFee'), value: rm(fee) }] : []),
          ...(saved ? [{ label: `${t('youSave')}${c.membership.pct && c.membership.tier ? ` · ${c.membership.tier.name} −${c.membership.pct}%` : ''}`, value: rm(saved), good: true }] : []),
        ]} />
      </Group>
    </Page>
  );
}
