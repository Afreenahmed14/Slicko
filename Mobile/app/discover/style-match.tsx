import { router } from 'expo-router';
import { MagicWand, Sparkle } from 'phosphor-react-native';
import { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';

import { PressableScale } from '../../src/components/common/PressableScale';
import { SubScreen } from '../../src/components/common/SubScreen';
import { useTheme } from '../../src/theme/theme';
import { brand } from '../../src/theme/colors';

const VIBES = ['Minimal', 'Streetwear', 'Romantic', 'Classic', 'Sporty', 'Bold', 'Boho', 'Vintage', 'Preppy'];
const MAX = 3;

/** Pick up to 3 vibes → opens matching results (backend ranks them; q carries the vibes). */
export default function StyleMatch() {
  const { colors, typography } = useTheme();
  const [sel, setSel] = useState<string[]>([]);
  const toggle = (v: string) => setSel((s) => (s.includes(v) ? s.filter((x) => x !== v) : s.length < MAX ? [...s, v] : s));
  return (
    <SubScreen title="Style Match">
      <ScrollView contentContainerStyle={styles.body} showsVerticalScrollIndicator={false}>
        <LinearGradient colors={[brand.navy, '#32123D', brand.pink]} style={styles.hero}>
          <Sparkle size={22} color="#FFD1E5" weight="fill" />
          <Text style={styles.heroEyebrow}>YOUR STYLE, YOUR RULES</Text>
          <Text style={styles.heroTitle}>Find the looks that feel like you.</Text>
          <Text style={styles.heroCopy}>Choose up to {MAX} aesthetics. We’ll use your picks to shape a relevant outfit search.</Text>
        </LinearGradient>
        <View style={{ gap: 5 }}>
          <Text style={[typography.title, { color: colors.textPrimary }]}>Choose your aesthetic</Text>
          <Text style={[typography.body, { color: colors.textSecondary }]}>Pick up to {MAX} vibes that feel like you.</Text>
        </View>
        <View style={styles.chips}>
          {VIBES.map((v) => {
            const on = sel.includes(v);
            return (
              <PressableScale key={v} onPress={() => toggle(v)} accessibilityRole="button" accessibilityState={{ selected: on }} style={[styles.chip, { backgroundColor: on ? colors.accent : colors.card, borderColor: colors.border }]}>
                <Text style={{ color: on ? colors.onAccent : colors.textPrimary, fontWeight: '700', fontSize: 15 }}>{v}</Text>
              </PressableScale>
            );
          })}
        </View>
        <Text style={{ color: colors.textMuted, fontSize: 12.5 }}>{sel.length}/{MAX} selected</Text>
        <PressableScale disabled={!sel.length} onPress={() => router.push({ pathname: '/search', params: { collection: 'style-match', q: sel.join(' '), title: 'Your Style Match' } })} accessibilityRole="button" accessibilityState={{ disabled: !sel.length }} style={[styles.cta, { backgroundColor: colors.accent, opacity: sel.length ? 1 : 0.4 }]}>
          <MagicWand size={20} weight="fill" color="#fff" />
          <Text style={{ color: '#fff', fontWeight: '800', fontSize: 16 }}>Find my outfits</Text>
        </PressableScale>
      </ScrollView>
    </SubScreen>
  );
}
const styles = StyleSheet.create({
  body: { padding: 20, gap: 18, paddingBottom: 36 },
  hero: { borderRadius: 24, padding: 22, minHeight: 190, justifyContent: 'flex-end', overflow: 'hidden' },
  heroEyebrow: { color: '#FFD1E5', fontSize: 9, fontWeight: '900', letterSpacing: 2, marginTop: 18 },
  heroTitle: { color: '#fff', fontSize: 27, lineHeight: 32, fontWeight: '800', marginTop: 7, maxWidth: '90%' },
  heroCopy: { color: 'rgba(255,255,255,0.78)', fontSize: 12, lineHeight: 18, marginTop: 8, maxWidth: '94%' },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  chip: { height: 46, paddingHorizontal: 20, borderRadius: 23, borderWidth: StyleSheet.hairlineWidth * 2, alignItems: 'center', justifyContent: 'center' },
  cta: { height: 54, borderRadius: 27, flexDirection: 'row', gap: 10, alignItems: 'center', justifyContent: 'center', marginTop: 8 },
});
