// Touch feedback and questions that must be answered.
import { Alert, Platform } from 'react-native';
import * as Haptics from 'expo-haptics';

const on = Platform.OS !== 'web';
/** a choice changed */ export const tap = () => { if (on) Haptics.selectionAsync().catch(() => {}); };
/** something was added */ export const thud = () => { if (on) Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {}); };
/** an order or upload went through */ export const success = () => { if (on) Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {}); };
/** something needs attention */ export const warn = () => { if (on) Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning).catch(() => {}); };

/** The system's own alert. Only for actions that cannot be undone. */
export function confirm(o: { title: string; message?: string; ok: string; cancel: string }): Promise<boolean> {
  if (Platform.OS === 'web') return Promise.resolve(window.confirm([o.title, o.message].filter(Boolean).join('\n\n')));
  return new Promise(done => Alert.alert(o.title, o.message, [
    { text: o.cancel, style: 'cancel', onPress: () => done(false) },
    { text: o.ok, style: 'destructive', onPress: () => done(true) },
  ], { cancelable: true, onDismiss: () => done(false) }));
}
