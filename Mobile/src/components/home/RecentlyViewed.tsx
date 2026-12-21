import { ClockCounterClockwise, X } from 'phosphor-react-native';
import { FlatList, StyleSheet, View } from 'react-native';

import { forgetViewed, useRecentlyViewed } from '../../store/recent';
import { GUTTER } from '../../theme/spacing';
import { PressableScale } from '../common/PressableScale';
import { ProductCard } from './ProductCard';
import { useRailCardWidth } from './ProductRail';
import { SectionHeader } from './SectionHeader';
import { clearViewed } from '../../store/recent';

/** "Continue Browsing" — real device history; hidden until the customer has viewed something. */
export function RecentlyViewed() {
  const items = useRecentlyViewed();
  const w = useRailCardWidth();
  if (!items.length) return null;
  return (
    <View>
      <SectionHeader title="Continue Browsing" icon={ClockCounterClockwise} onViewAll={clearViewed} actionLabel="Clear" />
      <FlatList
        data={items}
        horizontal
        keyExtractor={(p) => p.id}
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ paddingHorizontal: GUTTER - 2, paddingVertical: 4 }}
        ItemSeparatorComponent={() => <View style={{ width: 10 }} />}
        renderItem={({ item }) => (
          <View>
            <ProductCard product={item} width={w} studio />
            <PressableScale onPress={() => forgetViewed(item.id)} accessibilityRole="button" accessibilityLabel={`Remove ${item.name} from history`} hitSlop={8} style={styles.x}>
              <X size={12} weight="bold" color="#fff" />
            </PressableScale>
          </View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({ x: { position: 'absolute', top: -4, left: -4, width: 22, height: 22, borderRadius: 11, backgroundColor: 'rgba(8,15,43,0.8)', alignItems: 'center', justifyContent: 'center' } });
