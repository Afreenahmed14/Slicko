import { LinearGradient } from 'expo-linear-gradient';
import type { Icon } from 'phosphor-react-native';
import { StyleSheet, View } from 'react-native';

import { useTheme } from '../../theme/theme';
import { premiumOrange, softPink } from './tokens';

type Props = { icon: Icon; size?: number; active?: boolean };

/** Rounded icon tile. Active = premium orange gradient with a white icon; resting = soft pink (light) / muted navy (dark). */
export function IconBadge({ icon: I, size = 44, active = false }: Props) {
  const { colors, isDark } = useTheme();
  const r = size * 0.32;
  if (active) {
    return (
      <LinearGradient colors={premiumOrange.colors} start={premiumOrange.start} end={premiumOrange.end} style={[styles.box, { width: size, height: size, borderRadius: r }]}>
        <I size={size * 0.52} weight="bold" color="#FFFFFF" />
      </LinearGradient>
    );
  }
  return (
    <View style={[styles.box, { width: size, height: size, borderRadius: r, backgroundColor: isDark ? colors.surfaceMuted : softPink }]}>
      <I size={size * 0.52} weight="regular" color={colors.accent} />
    </View>
  );
}
const styles = StyleSheet.create({ box: { alignItems: 'center', justifyContent: 'center' } });
