import { CalendarCheck, Palette, Star, Tag } from 'phosphor-react-native';
import type { Icon } from 'phosphor-react-native';
import { FlatList, StyleSheet, Text, useWindowDimensions, View } from 'react-native';

import { useRemote } from '../../hooks/useRemote';
import { getAesthetics, getCelebrityStyle, getOccasionEdit } from '../../services/explore';
import { GUTTER } from '../../theme/spacing';
import { useTheme } from '../../theme/theme';
import type { Tile } from '../../types/explore';
import { openCollection } from '../../utils/nav';
import { RemoteSection } from '../home/RemoteSection';
import { SectionHeader } from '../home/SectionHeader';
import { OverlayCard } from './OverlayCard';

/** Horizontal rail of OverlayCards used by Occasion Edit and Celebrity Style. */
function TileRail({ title, icon, fetcher, prefix, w, h, empty, note }: { title: string; icon: Icon; fetcher: () => Promise<Tile[]>; prefix: string; w: number; h: number; empty: string; note?: string }) {
  const { colors } = useTheme();
  const state = useRemote(fetcher);
  return (
    <View>
      <SectionHeader title={title} icon={icon} onViewAll={() => openCollection(prefix, title)} actionLabel="See All" />
      {note ? <Text style={[styles.note, { color: colors.textMuted }]}>{note}</Text> : null}
      <RemoteSection state={state} skeletonHeight={h} empty={{ icon, title: empty }}>
        {(tiles) => (
          <FlatList data={tiles} horizontal keyExtractor={(t) => t.id} showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: GUTTER, paddingVertical: 4 }} ItemSeparatorComponent={() => <View style={{ width: 10 }} />} renderItem={({ item }) => <OverlayCard tile={item} width={w} height={h} icon={icon} onPress={() => openCollection(`${prefix}-${item.id}`, item.name)} />} />
        )}
      </RemoteSection>
    </View>
  );
}

export const OccasionEdit = () => <TileRail title="Occasion Edit" icon={CalendarCheck} fetcher={getOccasionEdit} prefix="occasion" w={118} h={156} empty="No occasions yet" />;

/** Never implies endorsement: copy states the looks are celebrity-INSPIRED and unaffiliated. */
export const CelebrityStyle = () => (
  <TileRail title="Celebrity Style" icon={Star} fetcher={getCelebrityStyle} prefix="celebrity" w={168} h={210} empty="No celebrity-inspired edits yet" note="Celebrity-inspired looks. Not affiliated with or endorsed by any celebrity." />
);

/** Two-column mosaic with alternating heights. */
export function AestheticZone() {
  const state = useRemote(getAesthetics);
  const { width } = useWindowDimensions();
  const w = Math.floor((width - GUTTER * 2 - 10) / 2);
  return (
    <View>
      <SectionHeader title="Aesthetic Zone" icon={Palette} onViewAll={() => openCollection('aesthetics', 'Aesthetic Zone')} actionLabel="See All" />
      <RemoteSection state={state} skeletonHeight={w * 1.6} empty={{ icon: Palette, title: 'No aesthetics yet' }}>
        {(tiles) => {
          const cols: Tile[][] = [[], []];
          tiles.forEach((t, i) => cols[i % 2].push(t));
          return (
            <View style={styles.mosaic}>
              {cols.map((col, ci) => (
                <View key={ci} style={{ gap: 10 }}>
                  {col.map((t, ri) => (
                    <OverlayCard key={t.id} tile={t} width={w} height={Math.round(w * ((ci + ri) % 2 === 0 ? 1.25 : 0.9))} icon={Tag} onPress={() => openCollection(`aesthetic-${t.id}`, t.name)} />
                  ))}
                </View>
              ))}
            </View>
          );
        }}
      </RemoteSection>
    </View>
  );
}

const styles = StyleSheet.create({
  note: { paddingHorizontal: GUTTER, marginTop: -6, marginBottom: 10, fontSize: 12 },
  mosaic: { flexDirection: 'row', gap: 10, paddingHorizontal: GUTTER, alignItems: 'flex-start' },
});
