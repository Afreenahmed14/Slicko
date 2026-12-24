// import { MagicWand } from 'phosphor-react-native';
// import { StyleSheet, Text, useWindowDimensions, View } from 'react-native';

// import { useRemote } from '../../hooks/useRemote';
// import { getRecommendations } from '../../services/home';
// import type { Product } from '../../types/home';
// import { GUTTER } from '../../theme/spacing';
// import { useTheme } from '../../theme/theme';
// import { openCollection } from '../../utils/nav';
// import { ProductCard } from './ProductCard';
// import { RemoteSection } from './RemoteSection';
// import { SectionHeader } from './SectionHeader';

// export function RecommendationsGrid() {
//   const { colors } = useTheme();
//   const state = useRemote(getRecommendations);
//   const { width } = useWindowDimensions();
//   const w = Math.floor((width - GUTTER * 2 - 12) / 2);
//   return (
//     <View>
//       <SectionHeader title="Picked for You" icon={MagicWand} onViewAll={() => openCollection('recommended', 'Picked for You')} />
//       <Text style={[styles.sub, { color: colors.textSecondary }]}>Based on your browsing, wishlist and past orders</Text>
//       <RemoteSection state={state} skeletonHeight={w * 1.4} empty={{ icon: MagicWand, title: 'Recommendations appear as you browse' }}>
//         {(items) => (
//           <View style={styles.grid}>
//             {items.slice(0, 6).map((p) => (
//               <ProductCard key={p.id} product={p} width={w} imageAspect={0.92} studio />
//             ))}
//           </View>
//         )}
//       </RemoteSection>
//     </View>
//   );
// }

// const styles = StyleSheet.create({
//   sub: { paddingHorizontal: GUTTER, marginTop: -6, marginBottom: 12, fontSize: 13 },
  
//   grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12, paddingHorizontal: GUTTER },
// });

import { MagicWand } from 'phosphor-react-native';
import { StyleSheet, Text, useWindowDimensions, View } from 'react-native';

import { useRemote } from '../../hooks/useRemote';
import { getRecommendations } from '../../services/home';
import type { Product } from '../../types/home';
import { GUTTER } from '../../theme/spacing';
import { useTheme } from '../../theme/theme';
import { openCollection } from '../../utils/nav';
import { ProductCard } from './ProductCard';
import { RemoteSection } from './RemoteSection';
import { SectionHeader } from './SectionHeader';

export function RecommendationsGrid() {
  const { colors } = useTheme();
  const state = useRemote<Product[]>(getRecommendations);
  const { width } = useWindowDimensions();
  const w = Math.floor((width - GUTTER * 2 - 12) / 2);

  return (
    <View>
      <SectionHeader
        title="Picked for You"
        icon={MagicWand}
        onViewAll={() => openCollection('recommended', 'Picked for You')}
      />

      <Text style={[styles.sub, { color: colors.textSecondary }]}>
        Based on your browsing, wishlist and past orders
      </Text>

      <RemoteSection
        state={state}
        skeletonHeight={w * 1.4}
        empty={{
          icon: MagicWand,
          title: 'Recommendations appear as you browse',
        }}
      >
        {(items) => (
          <View style={styles.grid}>
            {items.slice(0, 6).map((p: Product) => (
              <ProductCard
                key={p.id}
                product={p}
                width={w}
                imageAspect={0.92}
                studio
              />
            ))}
          </View>
        )}
      </RemoteSection>
    </View>
  );
}

const styles = StyleSheet.create({
  sub: {
    paddingHorizontal: GUTTER,
    marginTop: -6,
    marginBottom: 12,
    fontSize: 13,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    paddingHorizontal: GUTTER,
  },
});
