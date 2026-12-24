import { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { elevation, useTheme } from '../../theme/theme';

/** Height of the bar content (excl. safe area) — screens add this to their scroll padding. */
export const STICKY_BAR_H = 78;

/**
 * Bottom action bar. On tab screens pass `bottom` = the floating dock's `sceneInset` so the
 * bar sits above the dock; on stack screens it hugs the safe-area bottom.
 */
export function StickyBar({ children, bottom }: { children: ReactNode; bottom?: number }) {
  const theme = useTheme();
  const { bottom: safe } = useSafeAreaInsets();
  const floating = bottom !== undefined;
  return (
    <View
      style={[
        styles.bar,
        elevation(theme, 3),
        floating
          ? { bottom, left: 12, right: 12, borderRadius: 24, paddingBottom: 12 }
          : { bottom: 0, left: 0, right: 0, borderTopLeftRadius: 24, borderTopRightRadius: 24, paddingBottom: safe + 12 },
        { backgroundColor: theme.colors.surface, borderColor: theme.colors.border },
      ]}
    >
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: { position: 'absolute', paddingHorizontal: 18, paddingTop: 12, borderWidth: StyleSheet.hairlineWidth * 2, flexDirection: 'row', alignItems: 'center', gap: 14 },
});
