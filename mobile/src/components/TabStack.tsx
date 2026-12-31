// Every tab has its own small stack, so it gets the system's navigation bar with a large title.
import React from 'react';
import { Platform } from 'react-native';
import { Stack } from 'expo-router';
import { useTheme } from '../lib/theme';
import { LIQUID } from './Glass';

type Options = NonNullable<React.ComponentProps<typeof Stack>['screenOptions']>;

/** The look of all navigation bars. With iOS 26 the bar is Liquid Glass by itself; older iPhones get the system blur;
 *  the web draws its own bar (Page.web.tsx). Icons and titles on bars have one colour, never the brand red. */
export function useBars(): Options {
  const { C, hex } = useTheme();
  if (Platform.OS === 'web') return { headerShown: false, contentStyle: { backgroundColor: 'transparent' } };
  const base = { headerTintColor: C.label, headerTitleStyle: { color: C.label }, headerBackButtonDisplayMode: 'minimal', headerShadowVisible: false, contentStyle: { backgroundColor: C.bg } } as const;
  if (Platform.OS === 'android') return { ...base, headerStyle: { backgroundColor: hex.bg } };
  return LIQUID ? base : { ...base, headerTransparent: true, headerBlurEffect: 'systemChromeMaterial', headerLargeStyle: { backgroundColor: 'transparent' } };
}

export function TabStack() {
  return <Stack screenOptions={useBars()} />;
}
