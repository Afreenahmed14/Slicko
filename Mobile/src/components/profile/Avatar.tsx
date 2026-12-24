import { LinearGradient } from 'expo-linear-gradient';
import { Image, StyleSheet, Text, View } from 'react-native';

import { brandGradient } from '../../theme/colors';
import { useTheme } from '../../theme/theme';

const initials = (n: string) => n.trim().split(/\s+/).slice(0, 2).map((p) => p[0]?.toUpperCase() ?? '').join('') || 'S';

type Props = { name: string; photo?: string; size?: number };

/** Round profile photo inside the SLICKO gradient ring; shows the initials when there is no photo. */
export function Avatar({ name, photo, size = 68 }: Props) {
  const { colors } = useTheme();
  const inner = size - 6;
  return (
    <LinearGradient colors={brandGradient} start={{ x: 0, y: 0.2 }} end={{ x: 1, y: 0.8 }} style={{ width: size, height: size, borderRadius: size / 2, alignItems: 'center', justifyContent: 'center' }}>
      <View style={[styles.inner, { width: inner, height: inner, borderRadius: inner / 2, backgroundColor: colors.surface }]}>
        {photo ? (
          <Image source={{ uri: photo }} accessibilityLabel={`${name}'s profile photo`} style={{ width: inner, height: inner }} resizeMode="cover" />
        ) : (
          <Text style={{ color: colors.accent, fontSize: size * 0.34, fontWeight: '800' }}>{initials(name)}</Text>
        )}
      </View>
    </LinearGradient>
  );
}
const styles = StyleSheet.create({ inner: { alignItems: 'center', justifyContent: 'center', overflow: 'hidden' } });
