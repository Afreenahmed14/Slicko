import { router } from 'expo-router';
import { FilmReel } from 'phosphor-react-native';
import { FlatList, StyleSheet, Text, View } from 'react-native';

import { PressableScale } from '../../src/components/common/PressableScale';
import { SubScreen } from '../../src/components/common/SubScreen';
import { compact, mmss } from '../../src/components/explore/TrendingLooks';
import { ArtImage } from '../../src/components/home/ArtImage';
import { RemoteSection } from '../../src/components/home/RemoteSection';
import { useRemote } from '../../src/hooks/useRemote';
import { getReels } from '../../src/services/explore';
import { useTheme } from '../../src/theme/theme';

export default function ShopTheReel() {
  const { colors } = useTheme();
  const state = useRemote(getReels);
  return (
    <SubScreen title="Shop the Reel">
      <RemoteSection state={state} skeletonHeight={300} empty={{ icon: FilmReel, title: 'No reels yet' }}>
        {(reels) => (
          <FlatList data={reels} keyExtractor={(r) => r.id} contentContainerStyle={{ padding: 20, gap: 12 }} renderItem={({ item }) => (
            <PressableScale onPress={() => router.push({ pathname: '/reel/[id]', params: { id: item.id } })} accessibilityRole="button" accessibilityLabel={`${item.title}, ${item.products.length} products`} style={[styles.row, { backgroundColor: colors.card, borderColor: colors.border }]}>
              <ArtImage image={item} icon={FilmReel} style={styles.thumb} />
              <View style={{ flex: 1, gap: 4 }}>
                <Text numberOfLines={2} style={{ color: colors.textPrimary, fontWeight: '800', fontSize: 15 }}>{item.title}</Text>
                <Text style={{ color: colors.textSecondary, fontSize: 12.5 }}>{compact(item.views)} views{item.durationSec ? ` · ${mmss(item.durationSec)}` : ''}</Text>
                <Text style={{ color: colors.accent, fontWeight: '700', fontSize: 13 }}>{item.products.length} product{item.products.length === 1 ? '' : 's'} tagged</Text>
              </View>
            </PressableScale>
          )} />
        )}
      </RemoteSection>
    </SubScreen>
  );
}
const styles = StyleSheet.create({ row: { flexDirection: 'row', gap: 14, padding: 10, borderRadius: 20, borderWidth: StyleSheet.hairlineWidth * 2, alignItems: 'center' }, thumb: { width: 84, height: 112, borderRadius: 14 } });
