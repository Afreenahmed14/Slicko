import { Lightning } from 'phosphor-react-native';
import { useState } from 'react';
import { StyleSheet, Text, useWindowDimensions, View } from 'react-native';

import { PressableScale } from '../../src/components/common/PressableScale';
import { SubScreen } from '../../src/components/common/SubScreen';
import { EmptyState } from '../../src/components/common/EmptyState';
import { OverlayCard } from '../../src/components/explore/OverlayCard';
import { RemoteSection } from '../../src/components/home/RemoteSection';
import { useRemote } from '../../src/hooks/useRemote';
import { getBattles } from '../../src/services/explore';
import { useTheme } from '../../src/theme/theme';

/** Vote A/B. Votes are kept on-device for now; a results endpoint comes with the backend. */
export default function Battles() {
  const { colors, typography } = useTheme();
  const state = useRemote(getBattles);
  const { width } = useWindowDimensions();
  const [i, setI] = useState(0);
  const [picks, setPicks] = useState<Record<string, 'a' | 'b'>>({});
  const w = Math.floor((width - 40 - 12) / 2);

  return (
    <SubScreen title="Fashion Battles">
      <RemoteSection state={state} skeletonHeight={300} empty={{ icon: Lightning, title: 'No battles right now' }}>
        {(battles) => {
          const b = battles[i];
          if (!b)
            return (
              <View style={{ flex: 1, justifyContent: 'center' }}>
                <EmptyState icon={Lightning} title="You’ve voted in every battle!" message={`${Object.keys(picks).length} votes cast. New battles land soon.`} actionLabel="Vote again" onAction={() => { setI(0); setPicks({}); }} />
              </View>
            );
          const vote = (s: 'a' | 'b') => {
            setPicks((p) => ({ ...p, [b.id]: s }));
            setTimeout(() => setI((n) => n + 1), 650);
          };
          const picked = picks[b.id];
          return (
            <View style={styles.body}>
              <Text style={[typography.eyebrow, { color: colors.accent }]}>Battle {i + 1} of {battles.length}</Text>
              <Text style={[typography.title, { color: colors.textPrimary, marginTop: 4 }]}>{b.question}</Text>
              <View style={styles.row}>
                {(['a', 'b'] as const).map((s) => (
                  <View key={s} style={{ opacity: picked && picked !== s ? 0.4 : 1 }}>
                    <OverlayCard tile={b[s]} width={w} height={w * 1.5} a11yPrefix="Vote for" onPress={() => !picked && vote(s)} />
                    {picked === s ? <Text style={[styles.chosen, { color: colors.accent }]}>Your pick ✓</Text> : null}
                  </View>
                ))}
              </View>
              <PressableScale onPress={() => setI((n) => n + 1)} accessibilityRole="button" style={{ alignSelf: 'center', marginTop: 24 }}><Text style={{ color: colors.textSecondary, fontWeight: '700' }}>Skip</Text></PressableScale>
            </View>
          );
        }}
      </RemoteSection>
    </SubScreen>
  );
}
const styles = StyleSheet.create({ body: { padding: 20 }, row: { flexDirection: 'row', gap: 12, marginTop: 20 }, chosen: { textAlign: 'center', fontWeight: '800', marginTop: 8 } });
