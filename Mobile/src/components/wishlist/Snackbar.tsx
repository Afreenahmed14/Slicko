import { Text } from 'react-native';
import Animated, { FadeInDown, FadeOutDown } from 'react-native-reanimated';

import { usePalette } from '../profile/usePalette';
import { PressableScale } from '../common/PressableScale';

/** Bottom toast with an optional action (e.g. Undo). Parent controls visibility + auto-dismiss. */
export function Snackbar({ message, action, onAction, bottom }: { message: string; action?: string; onAction?: () => void; bottom: number }) {
  const s = usePalette();
  return (
    <Animated.View entering={FadeInDown.springify().damping(16)} exiting={FadeOutDown.duration(180)} style={{ position: 'absolute', left: 16, right: 16, bottom, minHeight: 50, borderRadius: 16, backgroundColor: s.isDark ? '#FFFFFF' : '#080F2B', flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, gap: 12 }}>
      <Text style={{ flex: 1, color: s.isDark ? '#080F2B' : '#FFFFFF', fontWeight: '600' }}>{message}</Text>
      {action ? <PressableScale onPress={onAction} accessibilityRole="button"><Text style={{ color: '#F50076', fontWeight: '800' }}>{action}</Text></PressableScale> : null}
    </Animated.View>
  );
}
