// Browser preview: the same tabs with our own glass tab bar.
import React from 'react';
import { Tabs } from 'expo-router/js-tabs';
import { TabBar } from '../../components/TabBar';

export default function TabsLayout() {
  return (
    <Tabs tabBar={props => <TabBar {...props} />} screenOptions={{ headerShown: false }}>
      <Tabs.Screen name="(home)" />
      <Tabs.Screen name="parts" />
      <Tabs.Screen name="garage" />
      <Tabs.Screen name="cart" />
      <Tabs.Screen name="me" />
    </Tabs>
  );
}
