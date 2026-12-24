import { StyleSheet, Text, View } from 'react-native';

import { GUTTER } from '../../theme/spacing';
import { useTheme } from '../../theme/theme';
import { Skeleton } from './Skeleton';

type Props = { index: number; title: string; stage: number };

/**
 * TEMPORARY (Stage 1 only): marks where each real section will be mounted,
 * so scrolling, sticky search and tab-bar clearance can be verified.
 * Each is replaced by its real component in Stages 2–5.
 */
export function SectionPlaceholder({ index, title, stage }: Props) {
  const { colors, typography } = useTheme();
  return (
    <View style={styles.wrap}>
      <Text style={[typography.eyebrow, { color: colors.accent }]}>{String(index + 1).padStart(2, '0')}</Text>
      <Text accessibilityRole="header" style={[typography.title, { color: colors.textPrimary, marginTop: 2 }]}>
        {title}
      </Text>
      <Skeleton style={styles.block} />
      <Text style={[typography.caption, { color: colors.textMuted, marginTop: 8 }]}>Arrives in Stage {stage}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { paddingHorizontal: GUTTER, marginBottom: 28 },
  block: { height: 150, borderRadius: 20, marginTop: 14 },
});
