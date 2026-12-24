import { CaretDown, WarningCircle } from 'phosphor-react-native';
import { memo, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { useRemote } from '../../hooks/useRemote';
import { getRecommendations } from '../../services/home';
import type { Product } from '../../types/home';
import { wishlistStore } from '../../store/persistedSet';
import { GUTTER } from '../../theme/spacing';
import { useTheme } from '../../theme/theme';
import { EmptyState } from '../common/EmptyState';
import { PressableScale } from '../common/PressableScale';
import { Skeleton } from '../common/Skeleton';
import { ProductGrid } from './ProductTile';

const PAGE = 8;

/**
 * PEOPLE ALSO VIEWED (Meesho): a heading in capitals and a two-column feed of products other shoppers looked at.
 * Starts with 8 and "See more" adds 8 at a time. Leaves out the product you are on and anything already wishlisted.
 */
export const PeopleAlsoViewed = memo(function PeopleAlsoViewed({ currentId, hideSaved }: { currentId?: string; hideSaved?: boolean }) {
  const { colors, typography } = useTheme();
  // const state = useRemote(getRecommendations);
  const state = useRemote<Product[]>(getRecommendations);
  const { items: saved } = wishlistStore.use();
  const [shown, setShown] = useState(PAGE);
  // const list = (state.data ?? []).filter((p) => p.id !== currentId && !(hideSaved && saved.includes(p.id)));

  const list = (state.data ?? []).filter(
  (p: Product) => p.id !== currentId && !(hideSaved && saved.includes(p.id))
);

  return (
    <View style={styles.wrap}>
      <Text accessibilityRole="header" style={[typography.heading, styles.title, { color: colors.textPrimary }]}>PEOPLE ALSO VIEWED</Text>
      {!state.data ? (
        state.status === 'error' ? (
          <EmptyState icon={WarningCircle} title="Couldn’t load suggestions" actionLabel="Retry" onAction={state.retry} />
        ) : (
          <View style={styles.skel}>{[0, 1].map((i) => <Skeleton key={i} style={styles.skelBox} />)}</View>
        )
      ) : list.length === 0 ? null : (
        <>
          <ProductGrid items={list.slice(0, shown)} />
          {shown < list.length ? (
            <PressableScale onPress={() => setShown((n) => n + PAGE)} accessibilityRole="button" style={[styles.more, { borderColor: colors.border, backgroundColor: colors.surface }]}>
              <Text style={{ color: colors.accent, fontWeight: '800' }}>See more</Text>
              <CaretDown size={14} weight="bold" color={colors.accent} />
            </PressableScale>
          ) : null}
        </>
      )}
    </View>
  );
});

const styles = StyleSheet.create({
  wrap: { marginTop: 30 },
  title: { paddingHorizontal: GUTTER, marginBottom: 14, letterSpacing: 0.6, fontSize: 19 },
  skel: { flexDirection: 'row', gap: 12, paddingHorizontal: GUTTER },
  skelBox: { flex: 1, height: 260 },
  more: { alignSelf: 'center', flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 18, paddingHorizontal: 26, height: 44, borderRadius: 22, borderWidth: 1 },
});
