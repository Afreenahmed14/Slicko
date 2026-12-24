import { BookmarkSimple, Newspaper } from 'phosphor-react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';

import { useRemote } from '../../hooks/useRemote';
import { getInspiration } from '../../services/home';
import { savedInspirationStore } from '../../store/persistedSet';
import { GUTTER } from '../../theme/spacing';
import { useTheme } from '../../theme/theme';
import type { InspirationPost } from '../../types/home';
import { openCollection } from '../../utils/nav';
import { PressableScale } from '../common/PressableScale';
import { ArtImage } from './ArtImage';
import { RemoteSection } from './RemoteSection';
import { SectionHeader } from './SectionHeader';

function Tile({ post, w }: { post: InspirationPost; w: number }) {
  const { colors } = useTheme();
  const { items } = savedInspirationStore.use();
  const saved = items.includes(post.id);
  return (
    <View style={{ width: w, height: w * post.aspect, borderRadius: 18, overflow: 'hidden', marginBottom: 10 }}>
      <PressableScale onPress={() => openCollection(`story-${post.id}`, post.title)} accessibilityRole="button" accessibilityLabel={`Open story ${post.title}`} style={StyleSheet.absoluteFill}>
        <ArtImage image={post} icon={Newspaper} style={StyleSheet.absoluteFill} />
        <LinearGradient colors={['transparent', 'rgba(8,15,43,0.7)']} style={styles.shade} />
        <Text numberOfLines={2} style={styles.title}>{post.title}</Text>
      </PressableScale>
      <Pressable hitSlop={8} onPress={() => savedInspirationStore.toggle(post.id)} accessibilityRole="button" accessibilityLabel={saved ? 'Unsave inspiration' : 'Save inspiration'} style={styles.save}>
        <BookmarkSimple size={16} weight={saved ? 'fill' : 'regular'} color={colors.accent} />
      </Pressable>
    </View>
  );
}

export function InspirationMasonry() {
  const { colors } = useTheme();
  const state = useRemote(getInspiration);
  const { width } = useWindowDimensions();
  const [cat, setCat] = useState('All');
  const w = Math.floor((width - GUTTER * 2 - 10) / 2);

  const cols = useMemo(() => {
    const posts = (state.data ?? []).filter((p) => cat === 'All' || p.category === cat);
    const c: [InspirationPost[], InspirationPost[]] = [[], []];
    const h = [0, 0];
    posts.forEach((p) => {
      const i = h[0] <= h[1] ? 0 : 1; // shortest-column-first masonry
      c[i].push(p);
      h[i] += p.aspect;
    });
    return c;
  }, [state.data, cat]);
  const cats = ['All', ...Array.from(new Set((state.data ?? []).map((p) => p.category)))];

  return (
    <View>
      <SectionHeader title="The Style Journal" icon={Newspaper} />
      <RemoteSection state={state} skeletonHeight={300} empty={{ icon: Newspaper, title: 'New stories soon' }}>
        {() => (
          <View>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips}>
              {cats.map((c) => (
                <PressableScale key={c} onPress={() => setCat(c)} accessibilityRole="button" accessibilityState={{ selected: cat === c }} style={[styles.chip, { backgroundColor: cat === c ? colors.accent : colors.card, borderColor: colors.border }]}>
                  <Text style={{ color: cat === c ? colors.onAccent : colors.textPrimary, fontSize: 12.5, fontWeight: '600' }}>{c}</Text>
                </PressableScale>
              ))}
            </ScrollView>
            <View style={styles.cols}>
              {cols.map((col, i) => (
                <View key={i}>{col.map((p) => <Tile key={p.id} post={p} w={w} />)}</View>
              ))}
            </View>
          </View>
        )}
      </RemoteSection>
    </View>
  );
}

const styles = StyleSheet.create({
  chips: { paddingHorizontal: GUTTER, gap: 8, paddingBottom: 12 },
  chip: { height: 34, paddingHorizontal: 14, borderRadius: 17, borderWidth: StyleSheet.hairlineWidth * 2, alignItems: 'center', justifyContent: 'center' },
  cols: { flexDirection: 'row', gap: 10, paddingHorizontal: GUTTER, alignItems: 'flex-start' },
  shade: { position: 'absolute', left: 0, right: 0, bottom: 0, height: '50%' },
  title: { position: 'absolute', left: 10, right: 38, bottom: 10, color: '#fff', fontWeight: '700', fontSize: 13 },
  save: { position: 'absolute', right: 8, bottom: 8, width: 28, height: 28, borderRadius: 14, backgroundColor: 'rgba(255,255,255,0.92)', alignItems: 'center', justifyContent: 'center' },
});
