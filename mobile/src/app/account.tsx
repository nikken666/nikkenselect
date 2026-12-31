// Log in or sign up, in a sheet. Individuals are active at once (retail prices); workshops and parts shops wait for
// NIKKEN's approval and then see their own prices.
import React, { useRef, useState } from 'react';
import { View } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { Icon } from '../components/Icon';
import { close, Page } from '../components/Page';
import { Segmented } from '../components/Segmented';
import { StateRow } from '../components/StateRow';
import { Txt } from '../components/Txt';
import { Button, Field, Group, Note, Row, type InputRef } from '../components/UI';
import { ApiError, call } from '../lib/api';
import { success, tap, warn } from '../lib/feel';
import { useApp } from '../lib/store';
import { S } from '../lib/theme';

type Mode = 'login' | 'apply';
type Kind = 'retail' | 'workshop' | 'shop';
type F = { phone: string; password: string; company: string; ssm_no: string; contact_name: string; email: string; address: string; state: string };

export default function Account() {
  const params = useLocalSearchParams<{ mode?: string; kind?: string }>();
  const { t, setToken, setContact, contact, catalog } = useApp();
  const [mode, setMode] = useState<Mode>(params.mode === 'apply' ? 'apply' : 'login');
  const [kind, setKind] = useState<Kind>(params.kind === 'shop' ? 'shop' : params.kind === 'workshop' || params.kind === 'trade' ? 'workshop' : 'retail');
  const [f, setF] = useState<F>({ phone: contact.phone || '', password: '', company: '', ssm_no: '', contact_name: contact.name || '', email: contact.email || '', address: contact.address || '', state: contact.state || 'Selangor' });
  const [err, setErr] = useState(''), [gaps, setGaps] = useState<(keyof F)[]>([]), [busy, setBusy] = useState(false), [done, setDone] = useState(false);
  const sign = mode === 'apply', business = kind !== 'retail';
  const refs = useRef<Partial<Record<keyof F, InputRef | null>>>({});
  const order = [...(sign && business ? ['company', 'ssm_no'] : []), ...(sign ? ['contact_name'] : []), 'phone', ...(sign ? ['email'] : []), ...(sign && business ? ['address'] : []), 'password'] as (keyof F)[];

  // the server asks for the same fields
  const open = (k: keyof F) => k === 'password' ? f.password.length < (sign ? 6 : 1) : k === 'phone' ? f.phone.replace(/[^\d+]/g, '').length < (sign ? 8 : 1) : (k === 'company' || k === 'contact_name') && !f[k].trim();
  const fieldsText = t(!sign ? 'loginFields' : business ? 'applyFields' : 'applyFieldsMe');
  const clear = () => { setErr(''); setGaps([]); };

  const submit = async () => {
    if (busy) return;
    const missing = order.filter(open);
    setGaps(missing);
    if (missing.length) { warn(); setErr(fieldsText); refs.current[missing[0]]?.focus(); return; }
    setErr(''); setBusy(true);
    try {
      const r = await call<{ token: string; status: string; kind: Kind; name: string }>(sign ? '/api/app/trade/register' : '/api/app/trade/login', { body: sign ? { ...f, kind } : { phone: f.phone, password: f.password } });
      await setToken(r.token); // wait for the account's prices: the "Cars" tab then appears behind this sheet, not in view
      success();
      if (sign) setContact({ name: f.contact_name, phone: f.phone, email: f.email, address: f.address, state: f.state });
      if (r.kind !== 'retail' && r.status === 'pending') setDone(true); else close();
    } catch (e) {
      const code = e instanceof ApiError ? e.code : '';
      warn(); setErr(code === 'fields' ? fieldsText : t(code === 'login' ? 'loginFailed' : code === 'exists' ? 'exists' : 'offline'));
    } finally { setBusy(false); }
  };

  const field = (k: keyof F, label: string, p: Partial<React.ComponentProps<typeof Field>> = {}) => {
    const next = order[order.indexOf(k) + 1];
    return <Field key={k} ref={r => { refs.current[k] = r; }} label={label} value={f[k]} error={gaps.includes(k)} onChangeText={v => { clear(); setF(x => ({ ...x, [k]: v })); }} autoCapitalize="words"
      returnKeyType={next ? 'next' : 'go'} submitBehavior={next ? 'submit' : 'blurAndSubmit'} onSubmitEditing={() => (next ? refs.current[next]?.focus() : submit())} {...p} />;
  };
  const FIELDS: Record<keyof F, () => React.ReactNode> = {
    company: () => field('company', t('company'), { autoComplete: 'organization', textContentType: 'organizationName' }),
    ssm_no: () => field('ssm_no', t('ssm'), { autoCapitalize: 'characters' }),
    contact_name: () => field('contact_name', t(business ? 'contactPerson' : 'yourName'), { autoComplete: 'name', textContentType: 'name' }),
    phone: () => field('phone', t('phone'), { keyboardType: 'phone-pad', autoCapitalize: 'none', autoComplete: 'tel', textContentType: sign ? 'telephoneNumber' : 'username' }),
    email: () => field('email', t('email'), { keyboardType: 'email-address', autoCapitalize: 'none', autoComplete: 'email', textContentType: 'emailAddress' }),
    address: () => field('address', t('shopAddress'), { autoComplete: 'street-address', textContentType: 'fullStreetAddress' }),
    state: () => (catalog ? <StateRow key="state" value={f.state} states={catalog.states} onChange={state => setF(x => ({ ...x, state }))} /> : null),
    password: () => field('password', t('password'), { secureTextEntry: true, autoCapitalize: 'none', autoComplete: sign ? 'new-password' : 'current-password', textContentType: sign ? 'newPassword' : 'password' }),
  };

  if (done) return (
    <Page title={t('account')} sheet>
      <View style={{ alignItems: 'center', gap: S.l, paddingVertical: 56 }}>
        <Icon name="okFill" size={56} c="ok" />
        <Txt s="title3" center style={{ maxWidth: 420 }}>{t('applied')}</Txt>
        <Button label={t('done')} onPress={close} style={{ minWidth: 200, marginTop: S.s }} />
      </View>
    </Page>
  );
  return (
    <Page title={t(sign ? 'signUp' : 'login')} sheet>
      <Txt s="subhead" c="label2" style={{ marginHorizontal: S.xs, marginBottom: S.l }}>{t('accountSub')}</Txt>
      <Segmented<Mode> value={mode} onChange={m => { setMode(m); clear(); }} label={t('account')} options={[{ value: 'login', label: t('login') }, { value: 'apply', label: t('signUp') }]} />
      {sign ? (
        <Group note={t(business ? 'tradeNote' : 'retailNote')}>
          {(['retail', 'workshop', 'shop'] as Kind[]).map(k => (
            <Row key={k} icon={k === 'retail' ? 'user' : k === 'workshop' ? 'car' : 'store'} title={t(k === 'retail' ? 'individual' : k === 'workshop' ? 'workshop' : 'partsShop')} sub={t(k === 'retail' ? 'retail' : 'trade')} check={kind === k} onPress={() => { tap(); setKind(k); clear(); }} />
          ))}
        </Group>
      ) : null}
      <Group>
        {order.flatMap(k => (k === 'address' ? [FIELDS.address(), FIELDS.state()] : [FIELDS[k]()]))}
      </Group>
      {err ? <Note tone="red" icon="warnFill" text={err} /> : null}
      <Button label={t(sign ? 'signUp' : 'login')} busy={busy} onPress={submit} style={{ marginTop: S.xxl }} />
    </Page>
  );
}
