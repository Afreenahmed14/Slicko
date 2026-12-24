import { Lightning, Trophy } from 'phosphor-react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { brand } from '../../src/theme/colors';
import { useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { StyleSheet, Text, useWindowDimensions, View } from 'react-native';

import { PressableScale } from '../../src/components/common/PressableScale';
import { SubScreen } from '../../src/components/common/SubScreen';
import { EmptyState } from '../../src/components/common/EmptyState';
import { OverlayCard } from '../../src/components/explore/OverlayCard';
import { RemoteSection } from '../../src/components/home/RemoteSection';
import { useRemote } from '../../src/hooks/useRemote';
import { getBattles } from '../../src/services/explore';
import { useTheme } from '../../src/theme/theme';

const VOTE_KEY = 'slicko.battles.v1';

/** Vote A/B. Votes are kept on-device for now; a results endpoint comes with the backend. */
export default function Battles() {
  const { colors, typography } = useTheme();
  const state = useRemote(getBattles);
  const { width } = useWindowDimensions();
  const [i, setI] = useState(0);
  const [picks, setPicks] = useState<Record<string, 'a' | 'b'>>({});
  useEffect(() => {
    AsyncStorage.getItem(VOTE_KEY).then((raw) => {
      if (raw) setPicks(JSON.parse(raw) as Record<string, 'a' | 'b'>);
    }).catch(() => {});
  }, []);
  const w = Math.floor((width - 40 - 12) / 2);

  return (
    <SubScreen title="Fashion Battles">
      <RemoteSection state={state} skeletonHeight={300} empty={{ icon: Lightning, title: 'No battles right now' }}>
        {(battles) => {
          const b = battles[i];
          if (!b)
            return (
              <View style={{ flex: 1, justifyContent: 'center' }}>
                <EmptyState icon={Lightning} title="You’ve reached the end!" message={`${Object.keys(picks).length} votes saved on this device. Come back for the next style face-off.`} actionLabel="Reset battles" onAction={() => { setI(0); setPicks({}); AsyncStorage.removeItem(VOTE_KEY).catch(() => {}); }} />
              </View>
            );
          const vote = (s: 'a' | 'b') => {
            const next = { ...picks, [b.id]: s };
            setPicks(next);
            AsyncStorage.setItem(VOTE_KEY, JSON.stringify(next)).catch(() => {});
            setTimeout(() => setI((n) => n + 1), 650);
          };
          const picked = picks[b.id];
          return (
            <View style={styles.body}>
              <LinearGradient colors={[brand.navy, '#32123D', brand.pink]} style={styles.hero}>
                <Trophy size={21} color="#FFD1E5" weight="fill" />
                <Text style={styles.heroEyebrow}>THE STYLE FACE-OFF</Text>
                <Text style={styles.heroTitle}>Choose your winner.</Text>
                <Text style={styles.heroCopy}>Battle {i + 1} of {battles.length} · Your vote stays on this device.</Text>
                <View style={styles.progressTrack}><View style={[styles.progressFill, { width: `${((i + 1) / battles.length) * 100}%` }]} /></View>
              </LinearGradient>
              <Text style={[typography.title, { color: colors.textPrimary, marginTop: 20 }]}>{b.question}</Text>
              <View style={styles.row}>
                {(['a', 'b'] as const).map((s) => (
                  <View key={s} style={{ opacity: picked && picked !== s ? 0.4 : 1 }}>
                    <OverlayCard tile={b[s]} width={w} height={w * 1.5} a11yPrefix="Vote for" onPress={() => !picked && vote(s)} />
                    {picked === s ? <Text style={[styles.chosen, { color: colors.accent }]}>Your pick ✓</Text> : null}
                  </View>
                ))}
              </View>
              <PressableScale disabled={!!picked} onPress={() => setI((n) => n + 1)} accessibilityRole="button" style={{ alignSelf: 'center', marginTop: 24, opacity: picked ? 0.45 : 1 }}><Text style={{ color: colors.textSecondary, fontWeight: '700' }}>Skip</Text></PressableScale>
            </View>
          );
        }}
      </RemoteSection>
    </SubScreen>
  );
}
const styles = StyleSheet.create({
  body: { padding: 20, paddingBottom: 36 },
  hero: { borderRadius: 24, padding: 20, minHeight: 170, justifyContent: 'flex-end' },
  heroEyebrow: { color: '#FFD1E5', fontSize: 9, fontWeight: '900', letterSpacing: 2, marginTop: 14 },
  heroTitle: { color: '#fff', fontSize: 26, lineHeight: 31, fontWeight: '800', marginTop: 5 },
  heroCopy: { color: 'rgba(255,255,255,0.76)', fontSize: 11, marginTop: 5 },
  progressTrack: { height: 4, borderRadius: 4, backgroundColor: 'rgba(255,255,255,0.2)', marginTop: 15, overflow: 'hidden' },
  progressFill: { height: 4, borderRadius: 4, backgroundColor: '#FFB900' },
  row: { flexDirection: 'row', gap: 12, marginTop: 20 },
  chosen: { textAlign: 'center', fontWeight: '800', marginTop: 8 },
});
