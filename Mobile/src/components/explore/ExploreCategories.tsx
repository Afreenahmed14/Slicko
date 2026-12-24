import { LinearGradient } from 'expo-linear-gradient';
import { Camera, FilmReel, Flame, Sparkle, TShirt, UsersThree, Books } from 'phosphor-react-native';
import type { Icon } from 'phosphor-react-native';
import { memo } from 'react';
import { ScrollView, StyleSheet, Text } from 'react-native';

import { brandGradient, brandGradientLocations } from '../../theme/colors';
import { GUTTER } from '../../theme/spacing';
import { useTheme } from '../../theme/theme';
import { PressableScale } from '../common/PressableScale';

export type ShortcutId = 'for-you' | 'outfits' | 'reels' | 'lookbooks' | 'trends' | 'creators';
export const SHORTCUTS: { id: ShortcutId; label: string; icon: Icon }[] = [
  { id: 'for-you', label: 'For You', icon: Sparkle },
  { id: 'outfits', label: 'Outfits', icon: TShirt },
  { id: 'reels', label: 'Reels', icon: FilmReel },
  { id: 'lookbooks', label: 'Lookbooks', icon: Books },
  { id: 'trends', label: 'Trends', icon: Flame },
  { id: 'creators', label: 'Creators', icon: UsersThree },
];

const Chip = memo(function Chip({ s, active, onPress }: { s: (typeof SHORTCUTS)[number]; active: boolean; onPress: () => void }) {
  const { colors } = useTheme();
  const I = s.icon;
  return (
    <PressableScale onPress={onPress} accessibilityRole="tab" accessibilityState={{ selected: active }} accessibilityLabel={s.label} style={[styles.chip, !active && { backgroundColor: colors.card, borderColor: colors.border, borderWidth: StyleSheet.hairlineWidth * 2 }]}>
      {active ? <LinearGradient colors={brandGradient} locations={brandGradientLocations} start={{ x: 0, y: 0.5 }} end={{ x: 1, y: 0.5 }} style={StyleSheet.absoluteFill} /> : null}
      <I size={18} weight={active ? 'fill' : 'regular'} color={active ? '#fff' : colors.textPrimary} />
      <Text style={[styles.label, { color: active ? '#fff' : colors.textPrimary }, active && styles.shadow]}>{s.label}</Text>
    </PressableScale>
  );
});

export function ExploreCategories({ active, onSelect }: { active: ShortcutId; onSelect: (id: ShortcutId) => void }) {
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.row}>
      {SHORTCUTS.map((s) => (
        <Chip key={s.id} s={s} active={s.id === active} onPress={() => onSelect(s.id)} />
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  row: { paddingHorizontal: GUTTER, gap: 8 },
  chip: { height: 42, paddingHorizontal: 16, borderRadius: 21, flexDirection: 'row', alignItems: 'center', gap: 7, overflow: 'hidden' },
  label: { fontSize: 14, fontWeight: '700' },
  shadow: { textShadowColor: 'rgba(8,15,43,0.45)', textShadowRadius: 3, textShadowOffset: { width: 0, height: 1 } },
});
