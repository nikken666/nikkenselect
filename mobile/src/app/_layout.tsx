import React, { useEffect, useMemo } from 'react';
import { Platform } from 'react-native';
import { DarkTheme, DefaultTheme, router, Stack, ThemeProvider } from 'expo-router';
import { useFonts } from 'expo-font';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import * as SystemUI from 'expo-system-ui';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { useBars } from '../components/TabStack';
import { onOrderNotification } from '../lib/push';
import { AppProvider, useApp } from '../lib/store';
import { FONT_FILES, LookProvider, useTheme } from '../lib/theme';

/** A page opened by a link or a notification has Home below it, so "back" and "close" lead somewhere. */
export const unstable_settings = { anchor: '(tabs)' };
SplashScreen.preventAutoHideAsync().catch(() => {});
const WEB = Platform.OS === 'web';

function Root() {
  const { ready } = useApp(), T = useTheme(), bars = useBars();
  const [fontsLoaded] = useFonts(FONT_FILES);
  useEffect(() => { if (ready && fontsLoaded) SplashScreen.hideAsync().catch(() => {}); }, [ready, fontsLoaded]);
  useEffect(() => onOrderNotification((no, t) => router.push({ pathname: '/order/[no]', params: { no, t } })), []);
  // the window behind the pages, seen for a moment while a page slides in
  useEffect(() => { SystemUI.setBackgroundColorAsync(T.hex.bg).catch(() => {}); }, [T.hex.bg]);
  // tells the system bars (and anything else the navigator draws) whether the look is light or dark
  const nav = useMemo(() => {
    const base = T.dark ? DarkTheme : DefaultTheme, h = T.hex;
    return { ...base, colors: { ...base.colors, primary: h.accent, background: h.bg, card: h.cell, text: h.label, border: h.sep, notification: h.accentFill } };
  }, [T.dark, T.hex]);
  if (!ready || !fontsLoaded) return null;
  return (
    <ThemeProvider value={nav}>
      <StatusBar style="auto" />
      <Stack screenOptions={bars}>
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="search" options={{ animation: T.still ? 'none' : 'fade' }} />
        <Stack.Screen name="account" options={WEB ? { presentation: 'transparentModal', animation: 'none' } : { presentation: 'modal' }} />
      </Stack>
    </ThemeProvider>
  );
}

export default function Layout() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <LookProvider>
          <AppProvider>
            <Root />
          </AppProvider>
        </LookProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
