import { UserCircle, UsersThree } from 'phosphor-react-native';
import { memo } from 'react';
import { FlatList, StyleSheet, Text, View } from 'react-native';

import { useRemote } from '../../hooks/useRemote';
import { getCreators } from '../../services/explore';
import { GUTTER } from '../../theme/spacing';
import { elevation, useTheme } from '../../theme/theme';
import type { Creator } from '../../types/explore';
import { openCollection } from '../../utils/nav';
import { PressableScale } from '../common/PressableScale';
import { ArtImage } from '../home/ArtImage';
import { RemoteSection } from '../home/RemoteSection';
import { SectionHeader } from '../home/SectionHeader';

const CreatorCard = memo(function CreatorCard({ c }: { c: Creator }) {
  const theme = useTheme();
  const { colors } = theme;
  return (
    <PressableScale onPress={() => openCollection(`creator-${c.id}`, c.name)} accessibilityRole="button" accessibilityLabel={`${c.name}, ${c.looks} looks`} style={[styles.card, elevation(theme, 1), { backgroundColor: colors.card, borderColor: colors.border }]}>
      <ArtImage image={c} icon={UserCircle} iconSize={34} style={styles.avatar} />
      <Text numberOfLines={1} style={[styles.name, { color: colors.textPrimary }]}>{c.name}</Text>
      <Text numberOfLines={1} style={{ color: colors.textSecondary, fontSize: 12 }}>{c.handle}</Text>
      <View style={[styles.pill, { backgroundColor: colors.accent }]}><Text style={styles.pillText}>{c.looks} looks</Text></View>
    </PressableScale>
  );
});

export function CreatorPicks() {
  const state = useRemote(getCreators);
  return (
    <View>
      <SectionHeader title="Creator Picks" icon={UsersThree} onViewAll={() => openCollection('creators', 'Creator Picks')} actionLabel="See All" />
      <RemoteSection state={state} skeletonHeight={170} empty={{ icon: UsersThree, title: 'No creators yet' }}>
        {(cs) => <FlatList data={cs} horizontal keyExtractor={(c) => c.id} showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: GUTTER, paddingVertical: 4 }} ItemSeparatorComponent={() => <View style={{ width: 10 }} />} renderItem={({ item }) => <CreatorCard c={item} />} />}
      </RemoteSection>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { width: 132, borderRadius: 22, borderWidth: StyleSheet.hairlineWidth * 2, padding: 12, alignItems: 'center' },
  avatar: { width: 72, height: 72, borderRadius: 36 },
  name: { fontSize: 14, fontWeight: '800', marginTop: 10 },
  pill: { marginTop: 10, height: 26, paddingHorizontal: 12, borderRadius: 13, justifyContent: 'center' },
  pillText: { color: '#fff', fontSize: 12, fontWeight: '700' },
});
