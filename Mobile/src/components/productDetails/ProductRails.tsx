import { WarningCircle } from 'phosphor-react-native';
import { memo, useEffect, useState } from 'react';
import { FlatList, StyleSheet, Text, View } from 'react-native';

import { getCompleteTheLook, getSimilarProducts } from '../../services/productDetails';
import { useRecentlyViewed } from '../../store/recent';
import { GUTTER } from '../../theme/spacing';
import { useTheme } from '../../theme/theme';
import type { Product } from '../../types/home';
import { EmptyState } from '../common/EmptyState';
import { Skeleton } from '../common/Skeleton';
import { ProductCard } from '../home/ProductCard';

const CARD_W = 164;

function Rail({ title, subtitle, items, status, onRetry, emptyTitle }: { title: string; subtitle?: string; items: Product[]; status: 'loading' | 'ready' | 'error'; onRetry?: () => void; emptyTitle: string }) {
  const { colors, typography } = useTheme();
  return (
    <View style={styles.wrap}>
      <Text style={[typography.title, { color: colors.textPrimary, fontSize: 20, paddingHorizontal: GUTTER }]} accessibilityRole="header">{title}</Text>
      {subtitle ? <Text style={{ color: colors.textSecondary, paddingHorizontal: GUTTER, marginTop: 2 }}>{subtitle}</Text> : null}
      {status === 'loading' ? (
        <View style={styles.skel}>{[0, 1, 2].map((i) => <Skeleton key={i} style={{ width: CARD_W, height: 230 }} />)}</View>
      ) : status === 'error' ? (
        <EmptyState icon={WarningCircle} title="Couldn’t load suggestions" actionLabel="Retry" onAction={onRetry} />
      ) : items.length === 0 ? (
        <Text style={{ color: colors.textMuted, paddingHorizontal: GUTTER, paddingTop: 12 }}>{emptyTitle}</Text>
      ) : (
        <FlatList
          horizontal
          data={items}
          keyExtractor={(p) => p.id}
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.list}
          initialNumToRender={3}
          windowSize={5}
          renderItem={({ item }) => <ProductCard product={item} width={CARD_W} imageAspect={0.86} />}
        />
      )}
    </View>
  );
}

function useRecs(fetcher: () => Promise<Product[]>, key: string) {
  const [s, setS] = useState<{ status: 'loading' | 'ready' | 'error'; items: Product[] }>({ status: 'loading', items: [] });
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    let live = true;
    setS((p) => ({ ...p, status: 'loading' }));
    fetcher().then((items) => live && setS({ status: 'ready', items: items.filter((p) => p.id !== key) })).catch(() => live && setS({ status: 'error', items: [] }));
    return () => { live = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, attempt]);
  return { ...s, retry: () => setAttempt((a) => a + 1) };
}

export const CompleteTheLook = memo(function CompleteTheLook({ productId, category }: { productId: string; category?: string }) {
  const r = useRecs(() => getCompleteTheLook(productId, category), productId);
  return <Rail title="Complete the Look" subtitle="Footwear, bags, watches & more to go with it" items={r.items} status={r.status} onRetry={r.retry} emptyTitle="No matching pieces for this item yet." />;
});

export const SimilarProducts = memo(function SimilarProducts({ productId, category }: { productId: string; category?: string }) {
  const r = useRecs(() => getSimilarProducts(productId, category), productId);
  return <Rail title="Similar Products" subtitle="Alternative styles, brands and price points" items={r.items} status={r.status} onRetry={r.retry} emptyTitle="No similar products found." />;
});

export const RecentlyViewed = memo(function RecentlyViewed({ currentId }: { currentId: string }) {
  const viewed = useRecentlyViewed().filter((p) => p.id !== currentId);
  if (!viewed.length) return null; // nothing viewed yet → no section
  return <Rail title="Recently Viewed" items={viewed} status="ready" emptyTitle="" />;
});
const styles = StyleSheet.create({
  wrap: { marginTop: 30 },
  list: { paddingHorizontal: GUTTER, gap: 12, paddingTop: 14, paddingBottom: 6 },
  skel: { flexDirection: 'row', gap: 12, paddingHorizontal: GUTTER, paddingTop: 14 },
});
