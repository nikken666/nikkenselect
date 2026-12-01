import React from 'react';
import { ActivityIndicator, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useApp } from '../lib/store';
import { C, head } from '../lib/theme';
import { SkewButton } from './UI';

/** Shows a loader, or an offline message with retry, until the catalogue is available. */
export function NeedsCatalog({ children }: { children: React.ReactNode }) {
  const { catalog, loadError, reload, t } = useApp();
  const insets = useSafeAreaInsets();
  if (catalog) return <>{children}</>;
  return (
    <View style={{ flex: 1, paddingTop: insets.top, alignItems: 'center', justifyContent: 'center', padding: 32, gap: 16, backgroundColor: C.paper }}>
      {loadError ? <>
        <Text style={[head(22), { textAlign: 'center' }]}>{t('offline')}</Text>
        <SkewButton label={t('retry')} onPress={reload} width={180} height={46} />
      </> : <ActivityIndicator color={C.red} />}
    </View>
  );
}
