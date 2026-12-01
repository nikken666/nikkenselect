// Push notifications: ask permission when the customer places an order, and open the order when a notification is tapped.
import { Platform } from 'react-native';
import Constants from 'expo-constants';
import * as Device from 'expo-device';
import * as Notifications from 'expo-notifications';

if (Platform.OS !== 'web') {
  Notifications.setNotificationHandler({
    handleNotification: async () => ({ shouldShowBanner: true, shouldShowList: true, shouldPlaySound: true, shouldSetBadge: false }),
  });
}

/** Expo push token for this phone, or '' when not available (simulator, web, permission refused, or no EAS project yet). */
export async function getPushToken(): Promise<string> {
  try {
    if (Platform.OS === 'web' || !Device.isDevice) return '';
    if (Platform.OS === 'android') {
      await Notifications.setNotificationChannelAsync('orders', { name: 'Orders', importance: Notifications.AndroidImportance.HIGH });
    }
    let { status } = await Notifications.getPermissionsAsync();
    if (status !== 'granted') status = (await Notifications.requestPermissionsAsync()).status;
    if (status !== 'granted') return '';
    const projectId = (Constants.expoConfig?.extra as any)?.eas?.projectId;
    if (!projectId) return '';
    return (await Notifications.getExpoPushTokenAsync({ projectId })).data;
  } catch {
    return '';
  }
}

/** Calls `open(no, t)` when the customer taps an order notification. Returns an unsubscribe function. */
export function onOrderNotification(open: (no: string, t: string) => void) {
  if (Platform.OS === 'web') return () => {};
  const sub = Notifications.addNotificationResponseReceivedListener(r => {
    const d = r.notification.request.content.data as any;
    if (d?.no && d?.t) open(String(d.no), String(d.t));
  });
  return () => sub.remove();
}
