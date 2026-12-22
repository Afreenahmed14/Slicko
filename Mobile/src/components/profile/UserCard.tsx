import { router } from 'expo-router';
import { PencilSimple } from 'phosphor-react-native';
import { StyleSheet, Text, View } from 'react-native';

import type { User } from '../../store/auth';
import { GUTTER } from '../../theme/spacing';
import { elevation, useTheme } from '../../theme/theme';
import { PressableScale } from '../common/PressableScale';
import { Avatar } from './Avatar';

/** Profile photo, name, phone / email and the Edit icon. */
export function UserCard({ user }: { user: User }) {
  const theme = useTheme();
  const { colors, typography } = theme;
  const goEdit = () => router.push({ pathname: '/profile/[slug]', params: { slug: 'edit-profile' } });
  return (
    <View style={[styles.card, elevation(theme, 1), { backgroundColor: colors.surface, borderColor: colors.border }]}>
      <PressableScale onPress={goEdit} accessibilityRole="button" accessibilityLabel="Change profile photo" hitSlop={6}>
        <Avatar name={user.name} photo={user.photo} size={68} />
      </PressableScale>
      <View style={styles.info}>
        <Text numberOfLines={1} style={[typography.heading, styles.name, { color: colors.textPrimary }]}>{user.name}</Text>
        <Text numberOfLines={1} style={[typography.body, { color: colors.textSecondary, marginTop: 2 }]}>
          {user.phone ?? user.email ?? 'SLICKO member'}
        </Text>
      </View>
      <PressableScale
        onPress={goEdit}
        accessibilityRole="button"
        accessibilityLabel="Edit profile"
        hitSlop={8}
        style={[styles.edit, { borderColor: colors.border, backgroundColor: colors.surfaceMuted }]}
      >
        <PencilSimple size={18} color={colors.accent} weight="bold" />
      </PressableScale>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { flexDirection: 'row', alignItems: 'center', gap: 14, marginHorizontal: GUTTER, padding: 14, borderRadius: 24, borderWidth: StyleSheet.hairlineWidth * 2 },
  info: { flex: 1, minWidth: 0 },
  name: { fontSize: 19, lineHeight: 24 },
  edit: { width: 40, height: 40, borderRadius: 20, borderWidth: StyleSheet.hairlineWidth * 2, alignItems: 'center', justifyContent: 'center' },
});
