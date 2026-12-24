import { BellRinging, Rocket } from 'phosphor-react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { StyleSheet, Text, useWindowDimensions, View } from 'react-native';

import { useCountdown } from '../../hooks/useCountdown';
import { useRemote } from '../../hooks/useRemote';
import { getFreshDrop, registerFreshDropReminder } from '../../services/home';
import { notifyMeStore } from '../../store/persistedSet';
import { GUTTER } from '../../theme/spacing';
import { useTheme } from '../../theme/theme';
import type { FreshDrop } from '../../types/home';
import { openCollection } from '../../utils/nav';
import { PressableScale } from '../common/PressableScale';
import { ArtImage } from './ArtImage';
import { PillCta } from './PillCta';
import { RemoteSection } from './RemoteSection';
import { SectionHeader } from './SectionHeader';

const Box = ({ v, l }: { v: number; l: string }) => (
  <View style={styles.box} accessibilityLabel={`${v} ${l}`}>
    <Text style={styles.num}>{String(v).padStart(2, '0')}</Text>
    <Text style={styles.unit}>{l}</Text>
  </View>
);

function DropCard({ drop }: { drop: FreshDrop }) {
  const { colors } = useTheme();
  const { width } = useWindowDimensions();
  const cd = useCountdown(drop.launchAt);
  const { items } = notifyMeStore.use();
  const on = items.includes(drop.id);
  const when = new Date(drop.launchAt).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' });

  const notify = () => {
    notifyMeStore.toggle(drop.id);
    if (!on) registerFreshDropReminder(drop.id).catch(() => {}); // best-effort; local flag already set
  };

  return (
    <View style={[styles.card, { height: Math.round((width - GUTTER * 2) * 0.82) }]}>
      <ArtImage image={drop} icon={Rocket} iconSize={56} style={StyleSheet.absoluteFill} />
      <LinearGradient colors={['rgba(8,15,43,0.15)', 'rgba(8,15,43,0.88)']} style={StyleSheet.absoluteFill} />
      <View style={styles.content}>
        <Text style={styles.eyebrow}>{cd.done ? 'NOW LIVE' : 'UPCOMING LAUNCH'}</Text>
        <Text style={styles.title} accessibilityRole="header">{drop.title}</Text>
        {cd.done ? (
          <PillCta label="Shop Now" onPress={() => openCollection('fresh-drops', drop.title)} />
        ) : (
          <>
            <View style={styles.row}>
              <Box v={cd.days} l="Days" /><Box v={cd.hours} l="Hrs" /><Box v={cd.minutes} l="Min" /><Box v={cd.seconds} l="Sec" />
            </View>
            <Text style={styles.when}>Launches {when}</Text>
            <PressableScale onPress={notify} accessibilityRole="button" accessibilityState={{ selected: on }} style={[styles.notify, { backgroundColor: on ? 'rgba(255,255,255,0.2)' : colors.accent }]}>
              <BellRinging size={16} weight={on ? 'fill' : 'bold'} color="#fff" />
              <Text style={styles.notifyText}>{on ? 'You’ll be notified' : 'Notify Me'}</Text>
            </PressableScale>
          </>
        )}
      </View>
    </View>
  );
}

export function FreshDrops() {
  const state = useRemote(getFreshDrop);
  if (state.status === 'success' && !state.data) return null;
  return (
    <View>
      <SectionHeader title="Fresh Drops" icon={Rocket} />
      <RemoteSection state={state} skeletonHeight={280}>{(d) => (d ? <DropCard drop={d} /> : null)}</RemoteSection>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { marginHorizontal: GUTTER, borderRadius: 26, overflow: 'hidden', justifyContent: 'flex-end' },
  content: { padding: 18, gap: 8 },
  eyebrow: { color: '#FFB900', fontSize: 11, fontWeight: '800', letterSpacing: 1.6 },
  title: { color: '#fff', fontSize: 26, lineHeight: 31, fontWeight: '700' },
  row: { flexDirection: 'row', gap: 8, marginTop: 4 },
  box: { minWidth: 58, paddingVertical: 8, borderRadius: 14, backgroundColor: 'rgba(255,255,255,0.16)', alignItems: 'center' },
  num: { color: '#fff', fontSize: 22, fontWeight: '800', fontVariant: ['tabular-nums'] },
  unit: { color: 'rgba(255,255,255,0.8)', fontSize: 10.5, fontWeight: '600' },
  when: { color: 'rgba(255,255,255,0.85)', fontSize: 12.5 },
  notify: { flexDirection: 'row', alignItems: 'center', gap: 8, alignSelf: 'flex-start', height: 42, paddingHorizontal: 18, borderRadius: 21, marginTop: 2 },
  notifyText: { color: '#fff', fontWeight: '700', fontSize: 14 },
});
