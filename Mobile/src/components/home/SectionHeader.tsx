import { ArrowRight } from 'phosphor-react-native';
import type { Icon } from 'phosphor-react-native';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { GUTTER } from '../../theme/spacing';
import { useTheme } from '../../theme/theme';

type Props = { title: string; icon?: Icon; onViewAll?: () => void; actionLabel?: string };

export function SectionHeader({ title, icon: IconCmp, onViewAll, actionLabel = 'View All' }: Props) {
  const { colors } = useTheme();
  return (
    <View style={styles.row}>
      <View style={styles.left}>
        {IconCmp ? <IconCmp size={24} weight="fill" color={colors.accent} /> : null}
        <Text accessibilityRole="header" style={[styles.title, { color: colors.textPrimary }]}>
          {title}
        </Text>
      </View>
      {onViewAll ? (
        <Pressable onPress={onViewAll} hitSlop={10} accessibilityRole="link" accessibilityLabel={`${actionLabel} ${title}`} style={styles.left}>
          <Text style={[styles.link, { color: colors.accent }]}>{actionLabel}</Text>
          <ArrowRight size={15} weight="bold" color={colors.accent} />
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: GUTTER, marginBottom: 12 },
  left: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  title: { fontSize: 21, lineHeight: 26, fontWeight: '800', letterSpacing: -0.3 },
  link: { fontSize: 14, fontWeight: '700' },
});
