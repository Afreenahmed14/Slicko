import { Watch } from 'phosphor-react-native';
import { useMemo, useState } from 'react';
import { FlatList, ScrollView, StyleSheet, Text, View } from 'react-native';

import { useRemote } from '../../hooks/useRemote';
import { getCompleteTheFit } from '../../services/explore';
import { GUTTER } from '../../theme/spacing';
import { useTheme } from '../../theme/theme';
import type { FitSlot } from '../../types/explore';
import { openCollection } from '../../utils/nav';
import { PressableScale } from '../common/PressableScale';
import { ProductCard } from '../home/ProductCard';
import { useRailCardWidth } from '../home/ProductRail';
import { RemoteSection } from '../home/RemoteSection';
import { SectionHeader } from '../home/SectionHeader';

const SLOTS: { id: FitSlot; label: string }[] = [
  { id: 'shoes', label: 'Shoes' }, { id: 'bags', label: 'Bags' }, { id: 'watches', label: 'Watches' },
  { id: 'sunglasses', label: 'Sunglasses' }, { id: 'jewellery', label: 'Jewellery' }, { id: 'accessories', label: 'Accessories' },
];

export function CompleteTheFit() {
  const { colors } = useTheme();
  const state = useRemote(getCompleteTheFit);
  const [slot, setSlot] = useState<FitSlot>('shoes');
  const w = useRailCardWidth();
  const items = useMemo(() => (state.data ?? []).filter((p) => p.fitSlot === slot), [state.data, slot]);
  const label = SLOTS.find((s) => s.id === slot)!.label;
  return (
    <View>
      <SectionHeader title="Complete the Fit" icon={Watch} onViewAll={() => openCollection(`fit-${slot}`, label)} actionLabel="See All" />
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips}>
        {SLOTS.map((s) => (
          <PressableScale key={s.id} onPress={() => setSlot(s.id)} accessibilityRole="tab" accessibilityState={{ selected: slot === s.id }} style={[styles.chip, { backgroundColor: slot === s.id ? colors.accent : colors.card, borderColor: colors.border }]}>
            <Text style={{ color: slot === s.id ? colors.onAccent : colors.textPrimary, fontSize: 13, fontWeight: '700' }}>{s.label}</Text>
          </PressableScale>
        ))}
      </ScrollView>
      <RemoteSection state={state} skeletonHeight={w * 1.4} empty={{ icon: Watch, title: 'Matching products coming soon' }}>
        {() => (
          <FlatList data={items} horizontal keyExtractor={(p) => p.id} showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: GUTTER - 2, paddingVertical: 4 }} ItemSeparatorComponent={() => <View style={{ width: 10 }} />} ListEmptyComponent={<Text style={{ color: colors.textMuted, paddingHorizontal: 4 }}>Nothing in {label.toLowerCase()} yet.</Text>} renderItem={({ item }) => <ProductCard product={item} width={w} studio />} />
        )}
      </RemoteSection>
    </View>
  );
}

const styles = StyleSheet.create({
  chips: { paddingHorizontal: GUTTER, gap: 8, paddingBottom: 12 },
  chip: { height: 36, paddingHorizontal: 16, borderRadius: 18, borderWidth: StyleSheet.hairlineWidth * 2, alignItems: 'center', justifyContent: 'center' },
});
