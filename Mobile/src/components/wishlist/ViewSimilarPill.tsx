import { BlurView } from 'expo-blur';
import { Cards } from 'phosphor-react-native';
import { StyleSheet, Text } from 'react-native';

import { usePalette } from '../profile/usePalette';
import { PressableScale } from '../common/PressableScale';

/** Frosted "View Similar" pill (Myntra-style). Position it with `style`. */
export function ViewSimilarPill({ onPress, label, style }: { onPress: () => void; label: string; style?: object }) {
  const s = usePalette();
  return (
    <PressableScale onPress={onPress} accessibilityRole="button" accessibilityLabel={label} style={[styles.pill, style]}>
      <BlurView intensity={40} tint={s.isDark ? 'dark' : 'light'} style={[styles.blur, { backgroundColor: s.isDark ? 'rgba(8,15,43,0.45)' : 'rgba(255,255,255,0.6)', borderColor: s.isDark ? 'rgba(255,255,255,0.18)' : 'rgba(8,15,43,0.08)' }]}>
        <Cards size={17} weight="bold" color={s.textPrimary} />
        <Text style={{ color: s.textPrimary, fontWeight: '700', fontSize: 13 }}>View Similar</Text>
      </BlurView>
    </PressableScale>
  );
}
const styles = StyleSheet.create({
  pill: { position: 'absolute', height: 34, borderRadius: 17, overflow: 'hidden' },
  blur: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 12, borderWidth: StyleSheet.hairlineWidth * 2, borderRadius: 17 },
});
