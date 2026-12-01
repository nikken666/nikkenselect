import React, { useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useApp } from '../lib/store';
import { call, ApiError } from '../lib/api';
import { C, head, jp } from '../lib/theme';
import { JP } from '../lib/jp';
import { Icon } from '../components/Icon';
import { Card, Press, Segmented, SkewButton } from '../components/UI';

export default function Trade() {
  const { t, setToken, catalog } = useApp();
  const insets = useSafeAreaInsets();
  const [mode, setMode] = useState<'login' | 'apply'>('login');
  const [f, setF] = useState({ phone: '', password: '', company: '', ssm_no: '', contact_name: '', email: '', address: '', state: 'Selangor' });
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState('');
  const set = (k: keyof typeof f) => (v: string) => setF({ ...f, [k]: v });

  const submit = async () => {
    setErr(''); setBusy(true);
    try {
      const r = await call<{ token: string; status: string }>(mode === 'login' ? '/api/app/trade/login' : '/api/app/trade/register', { body: mode === 'login' ? { phone: f.phone, password: f.password } : f });
      setToken(r.token);
      if (r.status === 'approved') router.back(); else setDone(t('applied'));
    } catch (e) {
      const code = e instanceof ApiError ? e.code : '';
      setErr(code === 'login' ? t('loginFailed') : code === 'exists' ? t('exists') : code === 'fields' ? t('applyFields') : t('offline'));
    } finally { setBusy(false); }
  };

  const field = (k: keyof typeof f, label: string, kb?: 'phone-pad' | 'email-address', secure?: boolean) => (
    <TextInput value={f[k]} onChangeText={set(k)} placeholder={label} placeholderTextColor={C.faint} style={s.input} keyboardType={kb} secureTextEntry={secure} autoCapitalize={kb || secure ? 'none' : 'words'} />
  );

  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: C.paper }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={{ paddingTop: Platform.OS === 'ios' ? 18 : insets.top + 12, paddingBottom: insets.bottom + 30 }} keyboardShouldPersistTaps="handled">
        <View style={s.head}>
          <View><Text style={head(32)}>{t('tradeTitle')}</Text><Text style={[jp(11.5), { marginTop: 4 }]}>{JP.trade}</Text></View>
          <Press onPress={() => router.back()} style={s.close} accessibilityLabel="Close"><Icon name="close" size={18} stroke={2} /></Press>
        </View>
        <Text style={{ marginHorizontal: 18, marginTop: 8, color: C.sub, fontSize: 13.5, lineHeight: 19 }}>{t('tradeSub')}</Text>
        {done ? (
          <Card style={{ margin: 16, padding: 18, gap: 14 }}>
            <Text style={{ fontSize: 15, lineHeight: 21, color: C.ink }}>{done}</Text>
            <SkewButton label={t('done')} color={C.ink} height={44} onPress={() => router.back()} />
          </Card>
        ) : <>
          <Segmented value={mode} onChange={setMode} style={{ marginHorizontal: 16, marginTop: 16 }} options={[{ value: 'login', label: t('login') }, { value: 'apply', label: t('apply') }]} />
          <Card style={{ marginHorizontal: 16, marginTop: 12 }}>
            {mode === 'apply' ? <>
              {field('company', t('company'))}<View style={s.line} />
              {field('ssm_no', t('ssm'))}<View style={s.line} />
              {field('contact_name', t('contactPerson'))}<View style={s.line} />
              {field('email', t('email'), 'email-address')}<View style={s.line} />
              {field('address', t('address'))}<View style={s.line} />
            </> : null}
            {field('phone', t('phone'), 'phone-pad')}<View style={s.line} />
            {field('password', t('password'), undefined, true)}
          </Card>
          {mode === 'apply' && catalog ? (
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 16, gap: 8, marginTop: 10 }}>
              {catalog.states.map(st => (
                <Press key={st} onPress={() => setF({ ...f, state: st })} style={[s.chip, f.state === st && s.chipOn]}><Text style={head(13.5, f.state === st ? '#fff' : C.sub, 0.6)}>{st}</Text></Press>
              ))}
            </ScrollView>
          ) : null}
          {err ? <Text style={{ color: C.red, marginHorizontal: 18, marginTop: 12 }}>{err}</Text> : null}
          <SkewButton label={busy ? '…' : mode === 'login' ? t('login') : t('apply')} disabled={busy} onPress={submit} style={{ marginHorizontal: 12, marginTop: 16 }} />
        </>}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const s = StyleSheet.create({
  head: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', paddingHorizontal: 18 },
  close: { width: 36, height: 36, borderRadius: 18, backgroundColor: C.card, borderWidth: 1, borderColor: C.line, alignItems: 'center', justifyContent: 'center' },
  input: { fontSize: 15, color: C.ink, paddingHorizontal: 14, paddingVertical: 13 },
  line: { height: StyleSheet.hairlineWidth, backgroundColor: C.line },
  chip: { height: 34, paddingHorizontal: 14, borderRadius: 17, borderWidth: 1, borderColor: C.line, backgroundColor: C.card, justifyContent: 'center' },
  chipOn: { backgroundColor: C.ink, borderColor: C.ink },
});
