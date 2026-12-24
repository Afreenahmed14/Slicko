import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';

import { brandGradient } from '../../theme/colors';
import { GUTTER } from '../../theme/spacing';
import { useTheme } from '../../theme/theme';
import { Logo } from '../common/Logo';
import { PrimaryButton } from '../common/PrimaryButton';

/** Logged-out state: "Please Login / Signup". */
export function LoginPrompt() {
  const { colors, typography } = useTheme();
  return (
    <View style={styles.wrap}>
      <LinearGradient colors={brandGradient} start={{ x: 0, y: 0.2 }} end={{ x: 1, y: 0.8 }} style={styles.ring}>
        <View style={[styles.card, { backgroundColor: colors.surface }]}>
          <Logo width={96} />
          <Text style={[typography.title, styles.title, { color: colors.textPrimary }]}>Please Login / Signup</Text>
          <Text style={[typography.body, styles.sub, { color: colors.textSecondary }]}>Track orders, save your wishlist and unlock member offers.</Text>
          <PrimaryButton label="Login / Sign up" onPress={() => router.push('/login')} style={styles.btn} />
        </View>
      </LinearGradient>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { paddingHorizontal: GUTTER },
  ring: { borderRadius: 26, padding: 1.5 },
  card: { borderRadius: 24.5, alignItems: 'center', paddingVertical: 24, paddingHorizontal: 20 },
  title: { marginTop: 16, textAlign: 'center' },
  sub: { marginTop: 6, textAlign: 'center' },
  btn: { marginTop: 18, alignSelf: 'stretch' },
});
