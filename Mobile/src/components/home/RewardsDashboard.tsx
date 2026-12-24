import { router } from 'expo-router';
import { Medal, UserCircle } from 'phosphor-react-native';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { useRemote } from '../../hooks/useRemote';
import { getRewards } from '../../services/home';
import { GUTTER } from '../../theme/spacing';
import { elevation, useTheme } from '../../theme/theme';
import type { Rewards } from '../../types/home';
import { PressableScale } from '../common/PressableScale';
import { Skeleton } from '../common/Skeleton';
import { SectionHeader } from './SectionHeader';

type Tab = 'rewards' | 'vouchers' | 'history';

function Dashboard({ r }: { r: Rewards }) {
  const theme = useTheme();
  const { colors } = theme;
  const [tab, setTab] = useState<Tab>('rewards');
  const pct = Math.min(1, r.nextRewardAt > 0 ? r.points / r.nextRewardAt : 0);
  const fmt = (d: string) => new Date(d).toLocaleDateString(undefined, { dateStyle: 'medium' });
  return (
    <View style={[styles.card, elevation(theme, 1), { backgroundColor: colors.card, borderColor: colors.border }]}>
      <Text style={{ color: colors.textSecondary, fontSize: 12 }}>Available points</Text>
      <Text style={{ color: colors.textPrimary, fontSize: 34, fontWeight: '800' }}>{r.points.toLocaleString('en-IN')}</Text>
      <View style={[styles.bar, { backgroundColor: colors.surfaceMuted }]}><View style={[styles.fill, { width: `${pct * 100}%`, backgroundColor: colors.accent }]} /></View>
      <Text style={{ color: colors.textSecondary, fontSize: 12, marginTop: 6 }}>{Math.max(0, r.nextRewardAt - r.points)} points to your next reward</Text>
      {r.expiring ? <Text style={{ color: colors.highlight, fontSize: 12, fontWeight: '600', marginTop: 4 }}>{r.expiring.points} points expire on {fmt(r.expiring.date)}</Text> : null}
      <View style={styles.tabs}>
        {(['rewards', 'vouchers', 'history'] as Tab[]).map((t) => (
          <PressableScale key={t} onPress={() => setTab(t)} accessibilityRole="tab" accessibilityState={{ selected: tab === t }} style={[styles.tab, { backgroundColor: tab === t ? colors.accent : colors.surfaceMuted }]}>
            <Text style={{ color: tab === t ? colors.onAccent : colors.textPrimary, fontWeight: '700', fontSize: 12.5, textTransform: 'capitalize' }}>{t}</Text>
          </PressableScale>
        ))}
      </View>
      {tab === 'rewards' && r.rewards.map((x) => <Row key={x.id} left={x.title} right={`${x.cost} pts`} />)}
      {tab === 'vouchers' && r.vouchers.map((x) => <Row key={x.id} left={x.title} right={`Expires ${fmt(x.expiresAt)}`} />)}
      {tab === 'history' && r.history.map((x) => <Row key={x.id} left={`${x.note} · ${fmt(x.date)}`} right={`${x.kind === 'earned' ? '+' : '−'}${x.points}`} />)}
    </View>
  );
}
function Row({ left, right }: { left: string; right: string }) {
  const { colors } = useTheme();
  return (
    <View style={[styles.row, { borderTopColor: colors.border }]}>
      <Text style={{ color: colors.textPrimary, flex: 1, fontSize: 13.5 }} numberOfLines={2}>{left}</Text>
      <Text style={{ color: colors.accent, fontWeight: '700', fontSize: 13 }}>{right}</Text>
    </View>
  );
}

/** Real balances only. Without a signed-in session/backend it prompts sign-in — never shows fake points. */
export function RewardsDashboard() {
  const { colors } = useTheme();
  const state = useRemote(getRewards);
  return (
    <View>
      <SectionHeader title="Membership & Rewards" icon={Medal} />
      {state.data ? <Dashboard r={state.data} /> : state.status === 'loading' ? (
        <Skeleton style={{ height: 160, marginHorizontal: GUTTER, borderRadius: 24 }} />
      ) : (
        <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border, alignItems: 'center' }]}>
          <UserCircle size={40} weight="duotone" color={colors.accent} />
          <Text style={{ color: colors.textPrimary, fontWeight: '800', fontSize: 16, marginTop: 8 }}>Sign in to see your rewards</Text>
          <Text style={{ color: colors.textSecondary, textAlign: 'center', fontSize: 13, marginTop: 4 }}>Your points, vouchers and history appear here once you’re signed in.</Text>
          <PressableScale onPress={() => router.navigate('/profile')} accessibilityRole="button" style={[styles.signin, { backgroundColor: colors.accent }]}><Text style={{ color: colors.onAccent, fontWeight: '700' }}>Go to Profile</Text></PressableScale>
          {state.status === 'error' && state.error?.code !== 'NOT_CONFIGURED' ? <Text style={{ color: colors.textMuted, fontSize: 12, marginTop: 8 }} onPress={state.retry}>Couldn’t load — tap to retry</Text> : null}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: { marginHorizontal: GUTTER, borderRadius: 26, borderWidth: StyleSheet.hairlineWidth * 2, padding: 18 },
  bar: { height: 8, borderRadius: 4, marginTop: 10, overflow: 'hidden' },
  fill: { height: '100%', borderRadius: 4 },
  tabs: { flexDirection: 'row', gap: 8, marginVertical: 14 },
  tab: { flex: 1, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  row: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 10, borderTopWidth: StyleSheet.hairlineWidth * 2 },
  signin: { marginTop: 14, height: 44, paddingHorizontal: 24, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
});
