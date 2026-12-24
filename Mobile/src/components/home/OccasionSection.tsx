import { Gift, CalendarCheck } from 'phosphor-react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { memo } from 'react';
import { FlatList, StyleSheet, Text, useWindowDimensions, View } from 'react-native';

import { useRemote } from '../../hooks/useRemote';
import { getOccasions } from '../../services/home';
import { GUTTER } from '../../theme/spacing';
import type { Occasion } from '../../types/home';
import { openCollection } from '../../utils/nav';
import { PressableScale } from '../common/PressableScale';
import { ArtImage } from './ArtImage';
import { RemoteSection } from './RemoteSection';
import { SectionHeader } from './SectionHeader';

const OccasionCard = memo(function OccasionCard({ o, width }: { o: Occasion; width: number }) {
  return (
    <PressableScale
      onPress={() => openCollection(`occasion-${o.id}`, o.name)}
      accessibilityRole="button"
      accessibilityLabel={`Shop ${o.name}`}
      style={{ width, height: width * 0.78, borderRadius: 18, overflow: 'hidden' }}
    >
      <ArtImage image={o} icon={CalendarCheck} iconSize={26} style={StyleSheet.absoluteFill} />
      <LinearGradient colors={['transparent', 'rgba(8,15,43,0.72)']} style={styles.shade} />
      <Text numberOfLines={2} style={styles.label}>
        {o.name}
      </Text>
    </PressableScale>
  );
});

export function OccasionSection() {
  const state = useRemote(getOccasions);
  const { width } = useWindowDimensions();
  const cardW = Math.floor((width - GUTTER * 2 - 8 * 3) / 4); // four across, scrolls if backend sends more
  return (
    <View>
      <SectionHeader title="Shop by Occasion" icon={Gift} onViewAll={() => openCollection('occasions', 'Shop by Occasion')} />
      <RemoteSection state={state} skeletonHeight={cardW * 0.78} empty={{ icon: Gift, title: 'No occasions yet' }}>
        {(items) => (
          <FlatList
            data={items}
            keyExtractor={(o) => o.id}
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ paddingHorizontal: GUTTER }}
            ItemSeparatorComponent={() => <View style={{ width: 8 }} />}
            renderItem={({ item }) => <OccasionCard o={item} width={cardW} />}
          />
        )}
      </RemoteSection>
    </View>
  );
}

const styles = StyleSheet.create({
  shade: { position: 'absolute', left: 0, right: 0, bottom: 0, height: '62%' },
  label: { position: 'absolute', left: 6, right: 6, bottom: 6, textAlign: 'center', color: '#fff', fontSize: 11.5, fontWeight: '700', textShadowColor: 'rgba(0,0,0,0.35)', textShadowRadius: 3 },
});
