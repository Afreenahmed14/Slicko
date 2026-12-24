import { router } from 'expo-router';
import { SquaresFour, X } from 'phosphor-react-native';
import { FlatList, StyleSheet, Text, useWindowDimensions, View } from 'react-native';

import { EmptyState } from '../../src/components/common/EmptyState';
import { PressableScale } from '../../src/components/common/PressableScale';
import { SubScreen } from '../../src/components/common/SubScreen';
import { ArtImage } from '../../src/components/home/ArtImage';
import { toggleMoodboard, useMoodboard } from '../../src/store/moodboard';
import { useTheme } from '../../src/theme/theme';
import { openCollection } from '../../src/utils/nav';

export default function Moodboard() {
  const { colors } = useTheme();
  const items = useMoodboard();
  const { width } = useWindowDimensions();
  const w = Math.floor((width - 40 - 12) / 2);
  return (
    <SubScreen title="Moodboard">
      {items.length === 0 ? (
        <View style={{ flex: 1, justifyContent: 'center' }}>
          <EmptyState icon={SquaresFour} title="Your moodboard is empty" message="Save looks and Vibes reels to keep your inspiration close." actionLabel="Explore Vibes" onAction={() => router.navigate('/vibes')} />
        </View>
      ) : (
        <FlatList data={items} numColumns={2} keyExtractor={(l) => l.id} columnWrapperStyle={{ gap: 12 }} contentContainerStyle={{ padding: 20, gap: 12 }} renderItem={({ item }) => (
          <View style={{ width: w }}>
            <PressableScale onPress={() => item.kind === 'reel' && item.sourceId ? router.push({ pathname: '/reel/[id]', params: { id: item.sourceId } }) : openCollection(`look-${item.id}`, item.title)} accessibilityRole="button" accessibilityLabel={`Open ${item.title}`}>
              <ArtImage image={item} icon={SquaresFour} style={{ width: w, height: w * 1.3, borderRadius: 18 }} />
              <Text numberOfLines={2} style={{ color: colors.textPrimary, fontWeight: '700', marginTop: 6 }}>{item.title}</Text>
            </PressableScale>
            <PressableScale onPress={() => toggleMoodboard(item)} accessibilityRole="button" accessibilityLabel={`Remove ${item.title}`} style={styles.x}><X size={14} weight="bold" color="#fff" /></PressableScale>
          </View>
        )} />
      )}
    </SubScreen>
  );
}
const styles = StyleSheet.create({ x: { position: 'absolute', top: 8, right: 8, width: 28, height: 28, borderRadius: 14, backgroundColor: 'rgba(8,15,43,0.65)', alignItems: 'center', justifyContent: 'center' } });
