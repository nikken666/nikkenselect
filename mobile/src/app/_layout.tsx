import React, { useEffect } from 'react';
import { router, Stack } from 'expo-router';
import { useFonts } from 'expo-font';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { AppProvider, useApp } from '../lib/store';
import { C, FONT_FILES } from '../lib/theme';
import { onOrderNotification } from '../lib/push';

SplashScreen.preventAutoHideAsync().catch(() => {});

function Root() {
  const { ready } = useApp();
  const [fontsLoaded] = useFonts(FONT_FILES);
  useEffect(() => { if (ready && fontsLoaded) SplashScreen.hideAsync().catch(() => {}); }, [ready, fontsLoaded]);
  useEffect(() => onOrderNotification((no, t) => router.push({ pathname: '/order/[no]', params: { no, t } })), []);
  if (!ready || !fontsLoaded) return null;
  return (
    <>
      <StatusBar style="dark" />
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: C.paper } }}>
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="product/[id]" />
        <Stack.Screen name="order/[no]" options={{ gestureEnabled: true }} />
        <Stack.Screen name="search" options={{ animation: 'fade' }} />
        <Stack.Screen name="account" options={{ presentation: 'modal' }} />
        <Stack.Screen name="member" />
        <Stack.Screen name="add-car" options={{ animation: 'slide_from_bottom' }} />
      </Stack>
    </>
  );
}

export default function Layout() {
  return (
    <SafeAreaProvider>
      <AppProvider>
        <Root />
      </AppProvider>
    </SafeAreaProvider>
  );
}
