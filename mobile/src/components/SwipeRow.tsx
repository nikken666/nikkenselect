// A list row that shows "Remove" when it is swiped to the left, like in Mail.
import React, { useEffect, useRef } from 'react';
import { Platform, View } from 'react-native';
import Swipeable from 'react-native-gesture-handler/ReanimatedSwipeable';
import Animated, { useAnimatedStyle, type SharedValue } from 'react-native-reanimated';
import { useApp } from '../lib/store';
import { useTheme } from '../lib/theme';
import { Icon } from './Icon';
import { Txt } from './Txt';
import { Press } from './UI';

const WEB = Platform.OS === 'web';
/** The red button lies under the row. It is only there while the row is open: no red at the round corners, and in a browser
 * the Tab key and screen readers do not stop at a button that nobody can see (phones skip it because it is transparent). */
function Remove({ progress, name, onPress }: { progress: SharedValue<number>; name: string; onPress: () => void }) {
  const T = useTheme(), { t } = useApp();
  const shown = useAnimatedStyle(() => { const open = progress.value > 0.01; return WEB ? { opacity: open ? 1 : 0, visibility: open ? 'visible' : 'hidden' } as object : { opacity: open ? 1 : 0 }; });
  return (
    <Animated.View style={[{ width: 92 }, shown]}>
      <Press onPress={onPress} accessibilityLabel={`${t('remove')}: ${name}`} dim={0.8} style={{ flex: 1, backgroundColor: T.C.accentFill, alignItems: 'center', justifyContent: 'center', gap: 4 }}>
        <Icon name="trash" size={21} color="#FFFFFF" />
        <Txt s="footnote" w="600" color="#FFFFFF">{t('remove')}</Txt>
      </Press>
    </Animated.View>
  );
}

export function SwipeRow({ onRemove, name, children }: { onRemove: () => void; name: string; children: React.ReactNode; inset?: number }) {
  const T = useTheme(), { t } = useApp();
  const row = useRef<React.ComponentRef<typeof View>>(null), dragged = useRef(false);
  useEffect(() => { // in a browser the end of a mouse drag also counts as a click: it must not open the product
    const el = WEB ? (row.current as unknown as HTMLElement | null) : null;
    if (!el) return;
    const down = () => { dragged.current = false; }, click = (e: Event) => { if (dragged.current) { dragged.current = false; e.preventDefault(); e.stopPropagation(); } };
    el.addEventListener('pointerdown', down, true); el.addEventListener('click', click, true);
    return () => { el.removeEventListener('pointerdown', down, true); el.removeEventListener('click', click, true); };
  }, []);
  const drag = () => { dragged.current = true; };
  return (
    <Swipeable friction={1.4} rightThreshold={36} overshootFriction={8} onSwipeableOpenStartDrag={drag} onSwipeableCloseStartDrag={drag} childrenContainerStyle={{ backgroundColor: T.C.cell }}
      renderRightActions={(progress: SharedValue<number>) => <Remove progress={progress} name={name} onPress={onRemove} />}>
      <View ref={row} accessibilityActions={[{ name: 'delete', label: t('remove') }]} onAccessibilityAction={e => { if (e.nativeEvent.actionName === 'delete') onRemove(); }}>{children}</View>
    </Swipeable>
  );
}
