// Log in or sign up. Individuals are active at once (retail prices); workshops / dealers wait for NIKKEN's approval (then trade prices).
import React, { useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useApp } from '../lib/store';
import { call, ApiError } from '../lib/api';
import { C, head, jp } from '../lib/theme';
import { JP } from '../lib/jp';
import { Icon } from '../components/Icon';
import { Card, Press, Segmented, SkewButton } from '../components/UI';

type Mode = 'login' | 'apply';
type Kind = 'retail' | 'workshop' | 'shop';

export default function Account() {
  const params = useLocalSearchParams<{ mode?: string; kind?: string }>();
  const { t, setToken, setContact, contact, catalog } = useApp();
  const insets = useSafeAreaInsets();
  const [mode, setMode] = useState<Mode>(params.mode === 'apply' ? 'apply' : 'login');
  const [kind, setKind] = useState<Kind>(params.kind === 'shop' ? 'shop' : params.kind === 'workshop' || params.kind === 'trade' ? 'workshop' : 'retail');
  const business = kind !== 'retail';
  const [f, setF] = useState({ phone: contact.phone || '', password: '', company: '', ssm_no: '', contact_name: contact.name || '', email: contact.email || '', address: contact.address || '', state: contact.state || 'Selangor' });
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState('');
  const set = (k: keyof typeof f) => (v: string) => setF({ ...f, [k]: v });

  const submit = async () => {
    setErr(''); setBusy(true);
    try {
      const r = await call<{ token: string; status: string; kind: Kind; name: string }>(mode === 'login' ? '/api/app/trade/login' : '/api/app/trade/register',
        { body: mode === 'login' ? { phone: f.phone, password: f.password } : { ...f, kind } });
      setToken(r.token);
      if (mode === 'apply') setContact({ name: f.contact_name, phone: f.phone, email: f.email, address: f.address, state: f.state });
      if (r.kind !== 'retail' && r.status === 'pending') setDone(t('applied')); else router.back();
    } catch (e) {
      const code = e instanceof ApiError ? e.code : '';
      setErr(code === 'login' ? t('loginFailed') : code === 'exists' ? t('exists') : code === 'fields' ? t('applyFields') : t('offline'));
    } finally { setBusy(false); }
  };

  const field = (k: keyof typeof f, label: string, kb?: 'phone-pad' | 'email-address', secure?: boolean) => (
    <TextInput value={f[k]} onChangeText={set(k)} placeholder={label} placeholderTextColor={C.faint} style={s.input} keyboardType={kb} secureTextEntry={secure}
      autoCapitalize={kb || secure ? 'none' : 'words'} autoComplete={secure ? (mode === 'login' ? 'current-password' : 'new-password') : kb === 'phone-pad' ? 'tel' : kb === 'email-address' ? 'email' : undefined} />
  );

  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: C.paper }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={{ paddingTop: Platform.OS === 'ios' ? 18 : insets.top + 12, paddingBottom: insets.bottom + 30 }} keyboardShouldPersistTaps="handled">
        <View style={s.head}>
          <View style={{ flex: 1 }}><Text style={head(32)}>{t('accountTitle')}</Text><Text style={[jp(11.5), { marginTop: 4 }]}>{JP.account}</Text></View>
          <Press onPress={() => router.back()} style={s.close} accessibilityLabel="Close"><Icon name="close" size={18} stroke={2} /></Press>
        </View>
        <Text style={{ marginHorizontal: 18, marginTop: 8, color: C.sub, fontSize: 13.5, lineHeight: 19 }}>{t('accountSub')}</Text>
        {done ? (
          <Card style={{ margin: 16, padding: 18, gap: 14 }}>
            <Text style={{ fontSize: 15, lineHeight: 21, color: C.ink }}>{done}</Text>
            <SkewButton label={t('done')} color={C.ink} height={44} onPress={() => router.back()} />
          </Card>
        ) : <>
          <Segmented<Mode> value={mode} onChange={m => { setMode(m); setErr(''); }} style={{ marginHorizontal: 16, marginTop: 16 }} options={[{ value: 'login', label: t('login') }, { value: 'apply', label: t('signUp') }]} />
          {mode === 'apply' ? <>
            <View style={{ flexDirection: 'row', gap: 10, marginHorizontal: 16, marginTop: 12 }}>
              {(['retail', 'workshop', 'shop'] as Kind[]).map(k => (
                <Press key={k} onPress={() => setKind(k)} style={[s.kind, kind === k && s.kindOn]} accessibilityRole="radio" accessibilityState={{ checked: kind === k }}>
                  <Icon name={k === 'retail' ? 'user' : k === 'workshop' ? 'car' : 'store'} size={20} stroke={1.8} />
                  <Text style={[head(15, C.ink, 0.4), { marginTop: 6 }]} numberOfLines={1}>{k === 'retail' ? t('individual') : k === 'workshop' ? t('workshop') : t('partsShop')}</Text>
                  <Text style={{ fontSize: 11.5, color: C.sub, marginTop: 3 }} numberOfLines={2}>{k === 'retail' ? t('retail') : t('trade')}</Text>
                  {kind === k ? <View style={s.tick}><Icon name="check" size={13} color="#fff" stroke={2.8} /></View> : null}
                </Press>
              ))}
            </View>
            <Text style={{ marginHorizontal: 18, marginTop: 8, fontSize: 12.5, color: C.sub }}>{kind === 'retail' ? t('retailNote') : t('tradeNote')}</Text>
          </> : null}
          <Card style={{ marginHorizontal: 16, marginTop: 12 }}>
            {mode === 'apply' && business ? <>
              {field('company', t('company'))}<View style={s.line} />
              {field('ssm_no', t('ssm'))}<View style={s.line} />
            </> : null}
            {mode === 'apply' ? <>
              {field('contact_name', business ? t('contactPerson') : t('yourName'))}<View style={s.line} />
            </> : null}
            {field('phone', t('phone'), 'phone-pad')}<View style={s.line} />
            {mode === 'apply' ? <>{field('email', t('email'), 'email-address')}<View style={s.line} /></> : null}
            {mode === 'apply' && business ? <>{field('address', t('shopAddress'))}<View style={s.line} /></> : null}
            {field('password', t('password'), undefined, true)}
          </Card>
          {mode === 'apply' && business && catalog ? (
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 16, gap: 8, marginTop: 10 }}>
              {catalog.states.map(st => (
                <Press key={st} onPress={() => setF({ ...f, state: st })} style={[s.chip, f.state === st && s.chipOn]}><Text style={head(13.5, f.state === st ? '#fff' : C.sub, 0.6)}>{st}</Text></Press>
              ))}
            </ScrollView>
          ) : null}
          {err ? <Text style={{ color: C.red, marginHorizontal: 18, marginTop: 12 }}>{err}</Text> : null}
          <SkewButton label={busy ? '…' : mode === 'login' ? t('login') : t('signUp')} disabled={busy} onPress={submit} style={{ marginHorizontal: 12, marginTop: 16 }} />
        </>}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const s = StyleSheet.create({
  head: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', paddingHorizontal: 18, gap: 12 },
  close: { width: 36, height: 36, borderRadius: 18, backgroundColor: C.card, borderWidth: 1, borderColor: C.line, alignItems: 'center', justifyContent: 'center' },
  input: { fontSize: 15, color: C.ink, paddingHorizontal: 14, paddingVertical: 13 },
  line: { height: StyleSheet.hairlineWidth, backgroundColor: C.line },
  kind: { flex: 1, borderWidth: 1, borderColor: C.line, backgroundColor: '#fff', borderRadius: 14, padding: 10, overflow: 'hidden', minHeight: 92 },
  kindOn: { borderWidth: 2, borderColor: C.ink },
  tick: { position: 'absolute', right: 0, top: 0, width: 24, height: 22, backgroundColor: C.red, alignItems: 'center', justifyContent: 'center', borderBottomLeftRadius: 10 },
  chip: { height: 34, paddingHorizontal: 14, borderRadius: 17, borderWidth: 1, borderColor: C.line, backgroundColor: C.card, justifyContent: 'center' },
  chipOn: { backgroundColor: C.ink, borderColor: C.ink },
});
