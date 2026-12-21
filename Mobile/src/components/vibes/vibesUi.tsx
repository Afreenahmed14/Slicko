import * as Haptics from 'expo-haptics';
import type { ReactNode } from 'react';
import { Platform, StyleSheet, Text, View } from 'react-native';

import { lightColors } from '../../theme/colors';
import { useTheme } from '../../theme/theme';

/** Shared look-and-feel for every Vibes surface. Colours come ONLY from the locked SLICKO tokens. */

export const serif = Platform.select({ ios: 'Georgia', android: 'serif', default: 'Georgia, serif' });

/** Frosted dark glass used for chips/controls that sit ON TOP of photography or video (same in both themes). */
export const GLASS = { bg: 'rgba(8,15,43,0.42)', border: 'rgba(255,255,255,0.20)' } as const;

/** Secondary text on the light "ivory" pill that floats over reels (matches lightColors.textSecondary). */
export const ON_LIGHT_MUTED = lightColors.textSecondary;

type Kind = 'light' | 'medium' | 'success';
/** Subtle haptic feedback; silently ignored on web / unsupported devices. */
export function buzz(kind: Kind = 'light') {
  if (Platform.OS === 'web') return;
  const run = kind === 'success'
    ? Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)
    : Haptics.impactAsync(kind === 'medium' ? Haptics.ImpactFeedbackStyle.Medium : Haptics.ImpactFeedbackStyle.Light);
  run.catch(() => {});
}

/** Eyebrow + serif title (+ optional trailing element) — the one section heading used across the combo page. */
export function SectionHeading({ eyebrow, title, right }: { eyebrow?: string; title: string; right?: ReactNode }) {
  const { colors } = useTheme();
  return (
    <View style={styles.headRow}>
      <View style={{ flex: 1 }}>
        {eyebrow ? <Text style={[styles.eyebrow, { color: colors.accent }]}>{eyebrow}</Text> : null}
        <Text accessibilityRole="header" style={[styles.title, { color: colors.textPrimary, fontFamily: serif }]}>{title}</Text>
      </View>
      {right}
    </View>
  );
}

const styles = StyleSheet.create({
  headRow: { flexDirection: 'row', alignItems: 'flex-end', gap: 12 },
  eyebrow: { fontSize: 10, fontWeight: '800', letterSpacing: 1.8 },
  title: { fontSize: 24, lineHeight: 30, fontWeight: '700', letterSpacing: -0.3, marginTop: 2 },
});
