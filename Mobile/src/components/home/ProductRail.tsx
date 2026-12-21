import type { Icon } from 'phosphor-react-native';
import { FlatList, useWindowDimensions, View } from 'react-native';

import { useRemote } from '../../hooks/useRemote';
import { GUTTER } from '../../theme/spacing';
import type { Product } from '../../types/home';
import { ProductCard } from './ProductCard';
import { RemoteSection } from './RemoteSection';
import { SectionHeader } from './SectionHeader';

const GAP = 10;

/** ~3.3 cards visible on phones, 4 on wide screens — a hint of the next card invites swiping. */
export function useRailCardWidth() {
  const { width } = useWindowDimensions();
  const visible = width >= 700 ? 4 : 3.3;
  return Math.floor((width - GUTTER - GAP * Math.floor(visible)) / visible);
}

type Props = { title: string; icon: Icon; fetcher: () => Promise<Product[]>; onViewAll: () => void; emptyTitle: string; studio?: boolean };

export function ProductRail({ title, icon, fetcher, onViewAll, emptyTitle, studio }: Props) {
  const state = useRemote(fetcher);
  const w = useRailCardWidth();
  return (
    <View>
      <SectionHeader title={title} icon={icon} onViewAll={onViewAll} />
      <RemoteSection state={state} skeletonHeight={w * 1.4} empty={{ icon, title: emptyTitle }}>
        {(items) => (
          <FlatList
            data={items}
            keyExtractor={(p) => p.id}
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ paddingHorizontal: GUTTER - 2, paddingVertical: 4 }}
            ItemSeparatorComponent={() => <View style={{ width: GAP }} />}
            initialNumToRender={4}
            windowSize={5}
            renderItem={({ item }) => <ProductCard product={item} width={w} studio={studio} />}
          />
        )}
      </RemoteSection>
    </View>
  );
}
