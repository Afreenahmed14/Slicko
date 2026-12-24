import { router } from 'expo-router';
import { CaretRight } from 'phosphor-react-native';
import { StyleSheet, Text, View } from 'react-native';

import { hrefFor, type ProfileMenuGroup } from '../../constants/profileMenu';
import { GUTTER } from '../../theme/spacing';
import { useTheme } from '../../theme/theme';
import { PressableScale } from '../common/PressableScale';
import { IconBadge } from './IconBadge';

/** A titled card of tappable rows (icon, label, optional subtitle, chevron). */
export function MenuSection({ group }: { group: ProfileMenuGroup }) {
  const { colors, typography } = useTheme();
  return (
    <View style={styles.wrap}>
      <Text accessibilityRole="header" style={[typography.eyebrow, styles.title, { color: colors.textSecondary }]}>{group.title}</Text>
      <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
        {group.items.map((item, i) => (
          <PressableScale key={item.slug} scaleTo={0.99} onPress={() => router.push(hrefFor(item) as never)} accessibilityRole="button" accessibilityLabel={item.label}>
            <View style={[styles.row, i < group.items.length - 1 && { borderBottomColor: colors.border, borderBottomWidth: StyleSheet.hairlineWidth * 2 }]}>
              <IconBadge icon={item.icon} size={40} />
              <View style={styles.text}>
                <Text numberOfLines={1} style={[typography.body, { color: colors.textPrimary, fontWeight: '600' }]}>{item.label}</Text>
                {item.sub ? <Text numberOfLines={1} style={[typography.caption, { color: colors.textSecondary, marginTop: 1 }]}>{item.sub}</Text> : null}
              </View>
              <CaretRight size={18} color={colors.textMuted} />
            </View>
          </PressableScale>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { paddingHorizontal: GUTTER, marginTop: 22 },
  title: { marginBottom: 8, marginLeft: 4 },
  card: { borderRadius: 20, borderWidth: StyleSheet.hairlineWidth * 2, overflow: 'hidden' },
  row: { flexDirection: 'row', alignItems: 'center', gap: 14, paddingHorizontal: 14, minHeight: 62 },
  text: { flex: 1, minWidth: 0 },
});
