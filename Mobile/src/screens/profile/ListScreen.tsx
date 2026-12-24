import type { Icon } from 'phosphor-react-native';
import { ReactElement, useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, FlatList, StyleSheet, Text, View } from 'react-native';

import { EmptyState } from '../../components/common/EmptyState';
import { SubScreen } from '../../components/common/SubScreen';
import { useTheme } from '../../theme/theme';

type Props<T> = {
  title: string; icon: Icon; empty: string; load: () => Promise<T[]>;
  keyOf: (item: T) => string; header?: ReactElement; row: (item: T) => ReactElement;
};

/** Shared loading / error / empty / list layout for the Profile pages. */
export function ListScreen<T>({ title, icon, empty, load, keyOf, header, row }: Props<T>) {
  const { colors } = useTheme();
  const [items, setItems] = useState<T[] | null>(null);
  const [failed, setFailed] = useState(false);
  const run = useCallback(() => {
    setFailed(false);
    load().then(setItems).catch(() => setFailed(true));
  }, [load]);
  useEffect(run, [run]);

  return (
    <SubScreen title={title}>
      {failed ? (
        <EmptyState icon={icon} title="Couldn’t load" message="Check your connection and try again." actionLabel="Retry" onAction={run} />
      ) : !items ? (
        <ActivityIndicator color={colors.accent} style={{ marginTop: 40 }} />
      ) : (
        <FlatList
          data={items}
          keyExtractor={keyOf}
          contentContainerStyle={styles.list}
          ListHeaderComponent={header}
          ListEmptyComponent={<EmptyState icon={icon} title={empty} />}
          renderItem={({ item }) => <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>{row(item)}</View>}
        />
      )}
    </SubScreen>
  );
}

export function Line({ title, sub, right }: { title: string; sub: string; right?: string }) {
  const { colors, typography } = useTheme();
  return (
    <View style={styles.line}>
      <View style={{ flex: 1 }}>
        <Text style={[typography.body, { color: colors.textPrimary, fontWeight: '700' }]}>{title}</Text>
        <Text style={[typography.caption, { color: colors.textSecondary, marginTop: 2 }]}>{sub}</Text>
      </View>
      {right ? <Text style={[typography.heading, { color: colors.accent, fontSize: 15 }]}>{right}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  list: { padding: 16, gap: 10, paddingBottom: 40 },
  card: { borderRadius: 16, borderWidth: 1, padding: 14 },
  line: { flexDirection: 'row', alignItems: 'center', gap: 12 },
});
