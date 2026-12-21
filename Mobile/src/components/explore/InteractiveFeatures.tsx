import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { FilmSlate, Lightning, MagicWand, SquaresFour } from 'phosphor-react-native';
import type { Icon } from 'phosphor-react-native';
import { StyleSheet, Text, useWindowDimensions, View } from 'react-native';

import { brand } from '../../theme/colors';
import { GUTTER } from '../../theme/spacing';
import { elevation, useTheme } from '../../theme/theme';
import { PressableScale } from '../common/PressableScale';
import { SectionHeader } from '../home/SectionHeader';

type Feature = { id: string; title: string; text: string; icon: Icon; href: '/discover/style-match' | '/discover/battles' | '/discover/moodboard' | '/discover/shop-the-reel'; from: string; to: string };
const FEATURES: Feature[] = [
  { id: 'a', title: 'AI Style Match', text: 'Find outfits based on your vibe and style.', icon: MagicWand, href: '/discover/style-match', from: brand.purple, to: brand.gradientPink },
  { id: 'b', title: 'Fashion Battles', text: 'Which outfit do you prefer?', icon: Lightning, href: '/discover/battles', from: brand.gradientPink, to: brand.orange },
  { id: 'c', title: 'Moodboard', text: 'Save and organize your favourite looks.', icon: SquaresFour, href: '/discover/moodboard', from: brand.blue, to: brand.purple },
  { id: 'd', title: 'Shop the Reel', text: 'Discover products directly from fashion videos.', icon: FilmSlate, href: '/discover/shop-the-reel', from: brand.orange, to: brand.yellow },
];

export function InteractiveFeatures() {
  const theme = useTheme();
  const { colors } = theme;
  const { width } = useWindowDimensions();
  const w = Math.floor((width - GUTTER * 2 - 12) / 2);
  return (
    <View>
      <SectionHeader title="Play & Discover" icon={Lightning} />
      <View style={styles.grid}>
        {FEATURES.map((f) => (
          <PressableScale key={f.id} onPress={() => router.push(f.href)} accessibilityRole="button" accessibilityLabel={`${f.title}. ${f.text}`} style={[styles.card, elevation(theme, 1), { width: w, backgroundColor: colors.card, borderColor: colors.border }]}>
            <LinearGradient colors={[f.from, f.to]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.bubble}>
              <f.icon size={24} weight="fill" color="#fff" />
            </LinearGradient>
            <Text style={[styles.title, { color: colors.textPrimary }]}>{f.title}</Text>
            <Text style={[styles.text, { color: colors.textSecondary }]}>{f.text}</Text>
          </PressableScale>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12, paddingHorizontal: GUTTER },
  card: { borderRadius: 22, borderWidth: StyleSheet.hairlineWidth * 2, padding: 14, minHeight: 150 },
  bubble: { width: 46, height: 46, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  title: { fontSize: 15.5, fontWeight: '800', marginTop: 12 },
  text: { fontSize: 12.5, lineHeight: 17, marginTop: 3 },
});
