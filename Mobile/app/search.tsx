import { router, useLocalSearchParams } from 'expo-router';
import { CloudSlash, MagnifyingGlass, SlidersHorizontal, WarningCircle, X } from 'phosphor-react-native';
import { useEffect, useState } from 'react';
import { ActivityIndicator, FlatList, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BottomSheet } from '../src/components/common/BottomSheet';
import { EmptyState } from '../src/components/common/EmptyState';
import { IconButton } from '../src/components/common/IconButton';
import { PressableScale } from '../src/components/common/PressableScale';
import { ArtImage } from '../src/components/home/ArtImage';
import { ScreenHeader } from '../src/components/common/ScreenHeader';
import { Skeleton } from '../src/components/common/Skeleton';
import { useProductSearch } from '../src/hooks/useProductSearch';
import { useTheme } from '../src/theme/theme';
import type { ProductSummary, SearchSort } from '../src/types/product';
import { formatPrice } from '../src/utils/format';

/** Category labels from the approved brief; replaced by backend categories later. */
const CATEGORIES = ['Women', 'Men', 'Kids & Baby', 'Watches', 'Footwear', 'Bags', 'Beauty', 'Home & Living'];
const SORTS: { id: SearchSort; label: string }[] = [
  { id: 'relevance', label: 'Relevance' },
  { id: 'newest', label: 'Newest' },
  { id: 'price_asc', label: 'Price: low to high' },
  { id: 'price_desc', label: 'Price: high to low' },
];

function Chip({ label, selected, onPress }: { label: string; selected: boolean; onPress: () => void }) {
  const { colors, typography } = useTheme();
  return (
    <PressableScale
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ selected }}
      style={[styles.chip, selected ? { backgroundColor: colors.accent } : { backgroundColor: colors.surfaceMuted }]}
    >
      <Text style={[typography.caption, { color: selected ? colors.onAccent : colors.textPrimary, fontWeight: '600' }]}>{label}</Text>
    </PressableScale>
  );
}

function ResultCard({ item }: { item: ProductSummary }) {
  const { colors, typography } = useTheme();
  return (
    <PressableScale
      style={styles.card}
      accessibilityRole="button"
      accessibilityLabel={`${item.name}, ${formatPrice(item.price, item.currency)}`}
      onPress={() => router.push({ pathname: '/product/[id]', params: { id: item.id } })}
    >
      <ArtImage image={{ imageUrl: item.imageUrl, imageKey: item.imageKey }} label={item.name} style={styles.cardImg} />
      <Text numberOfLines={2} style={[typography.body, { color: colors.textPrimary, marginTop: 8, fontWeight: '600' }]}>{item.name}</Text>
      <Text style={[typography.body, { color: colors.accent, fontWeight: '700' }]}>{formatPrice(item.price, item.currency)}</Text>
    </PressableScale>
  );
}

export default function SearchScreen() {
  const { colors, typography } = useTheme();
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams<{ q?: string; filters?: string; category?: string; collection?: string; title?: string }>();

  const [query, setQuery] = useState(params.q ?? '');
  const [debounced, setDebounced] = useState(params.q ?? '');
  const [category, setCategory] = useState<string | null>(params.category ?? null);
  const [sort, setSort] = useState<SearchSort>('relevance');
  const [sheet, setSheet] = useState(params.filters === '1');

  useEffect(() => {
    const t = setTimeout(() => setDebounced(query), 350);
    return () => clearTimeout(t);
  }, [query]);

  const { items, status, error, loadingMore, retry, loadMore } = useProductSearch({ q: debounced, category, sort, collection: params.collection ?? null });
  const activeFilters = (category ? 1 : 0) + (sort !== 'relevance' ? 1 : 0);

  const notConfigured = error?.code === 'NOT_CONFIGURED';

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <ScreenHeader title={params.title ?? params.category ?? 'Search'} />
      <View style={styles.bar}>
        <View style={[styles.field, { backgroundColor: colors.surfaceMuted, borderColor: colors.border }]}>
          <MagnifyingGlass size={20} color={colors.textMuted} />
          <TextInput
            value={query}
            onChangeText={setQuery}
            autoFocus={params.filters !== '1'}
            returnKeyType="search"
            autoCorrect={false}
            placeholder="Search styles, brands, collections"
            placeholderTextColor={colors.textMuted}
            accessibilityLabel="Search products"
            style={[styles.input, { color: colors.textPrimary }]}
          />
          {query ? (
            <Pressable onPress={() => setQuery('')} hitSlop={10} accessibilityRole="button" accessibilityLabel="Clear search">
              <X size={18} color={colors.textMuted} weight="bold" />
            </Pressable>
          ) : null}
        </View>
        <View>
          <IconButton icon={SlidersHorizontal} label={`Filters${activeFilters ? `, ${activeFilters} active` : ''}`} filled size={48} onPress={() => setSheet(true)} />
          {activeFilters ? (
            <View style={[styles.badge, { backgroundColor: colors.highlight }]}>
              <Text style={styles.badgeText}>{activeFilters}</Text>
            </View>
          ) : null}
        </View>
      </View>

      {status === 'loading' ? (
        <View style={styles.grid}>
          {[0, 1, 2, 3].map((i) => (
            <View key={i} style={styles.card}>
              <Skeleton style={styles.cardImg} />
              <Skeleton style={{ height: 14, marginTop: 10, borderRadius: 7 }} />
            </View>
          ))}
        </View>
      ) : status === 'error' && items.length === 0 ? (
        <EmptyState
          icon={notConfigured ? CloudSlash : WarningCircle}
          title={notConfigured ? 'Search isn’t connected yet' : 'Couldn’t load results'}
          message={
            notConfigured
              ? 'Set EXPO_PUBLIC_API_BASE_URL to your SLICKO backend to enable product search.'
              : 'Check your connection and try again.'
          }
          actionLabel="Try again"
          onAction={retry}
        />
      ) : status === 'idle' ? (
        <EmptyState icon={MagnifyingGlass} title="Find your next look" message="Type at least 2 characters or choose a category from Filters." />
      ) : items.length === 0 ? (
        <EmptyState icon={MagnifyingGlass} title="No matches" message="Try a different spelling or clear some filters." />
      ) : (
        <FlatList
          data={items}
          keyExtractor={(i) => i.id}
          numColumns={2}
          columnWrapperStyle={styles.col}
          renderItem={({ item }) => <ResultCard item={item} />}
          onEndReachedThreshold={0.5}
          onEndReached={loadMore}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: insets.bottom + 24 }}
          ListFooterComponent={
            loadingMore ? (
              <ActivityIndicator color={colors.accent} style={{ margin: 16 }} />
            ) : status === 'error' ? (
              <EmptyState icon={WarningCircle} title="Couldn’t load more" actionLabel="Retry" onAction={retry} />
            ) : undefined
          }
        />
      )}

      <BottomSheet visible={sheet} onClose={() => setSheet(false)} title="Filters">
        <Text style={[typography.eyebrow, { color: colors.textMuted, marginBottom: 10 }]}>Category</Text>
        <View style={styles.chips}>
          {CATEGORIES.map((c) => (
            <Chip key={c} label={c} selected={category === c} onPress={() => setCategory(category === c ? null : c)} />
          ))}
        </View>
        <Text style={[typography.eyebrow, { color: colors.textMuted, marginTop: 18, marginBottom: 10 }]}>Sort by</Text>
        <View style={styles.chips}>
          {SORTS.map((s) => (
            <Chip key={s.id} label={s.label} selected={sort === s.id} onPress={() => setSort(s.id)} />
          ))}
        </View>
        <View style={styles.sheetRow}>
          <PressableScale
            accessibilityRole="button"
            onPress={() => {
              setCategory(null);
              setSort('relevance');
            }}
            style={[styles.sheetBtn, { borderColor: colors.border, borderWidth: 1, flex: 1 }]}
          >
            <Text style={[typography.heading, { color: colors.textPrimary, fontSize: 15 }]}>Clear</Text>
          </PressableScale>
          <PressableScale accessibilityRole="button" onPress={() => setSheet(false)} style={[styles.sheetBtn, { backgroundColor: colors.accent, flex: 2 }]}>
            <Text style={[typography.heading, { color: colors.onAccent, fontSize: 15 }]}>Show results</Text>
          </PressableScale>
        </View>
      </BottomSheet>
    </View>
  );
}

const styles = StyleSheet.create({
  bar: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 20, paddingBottom: 12 },
  field: { flex: 1, height: 48, borderRadius: 24, borderWidth: StyleSheet.hairlineWidth * 2, flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 16 },
  input: { flex: 1, fontSize: 15, height: '100%', paddingVertical: 0 },
  badge: { position: 'absolute', top: -2, right: -2, minWidth: 18, height: 18, borderRadius: 9, alignItems: 'center', justifyContent: 'center' },
  badgeText: { color: '#fff', fontSize: 11, fontWeight: '700' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', paddingHorizontal: 20, gap: 14 },
  col: { gap: 14 },
  card: { flex: 1, marginBottom: 18, minWidth: '45%' },
  cardImg: { aspectRatio: 3 / 4, borderRadius: 18 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { paddingHorizontal: 14, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  sheetRow: { flexDirection: 'row', gap: 12, marginTop: 24 },
  sheetBtn: { height: 50, borderRadius: 25, alignItems: 'center', justifyContent: 'center' },
});
