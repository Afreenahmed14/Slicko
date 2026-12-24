import { ReactNode } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { SubScreen } from '../../components/common/SubScreen';
import { useTheme } from '../../theme/theme';

export function Page({ title, note, children }: { title: string; note?: string; children: ReactNode }) {
  const { colors, typography } = useTheme();
  return (
    <SubScreen title={title}>
      <ScrollView contentContainerStyle={styles.list}>
        {children}
        {note ? <Text style={[typography.caption, { color: colors.textSecondary, textAlign: 'center' }]}>{note}</Text> : null}
      </ScrollView>
    </SubScreen>
  );
}

export function Card({ children }: { children: ReactNode }) {
  const { colors } = useTheme();
  return <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>{children}</View>;
}

const styles = StyleSheet.create({
  list: { padding: 16, gap: 10, paddingBottom: 40 },
  card: { borderRadius: 16, borderWidth: 1, padding: 14 },
});
