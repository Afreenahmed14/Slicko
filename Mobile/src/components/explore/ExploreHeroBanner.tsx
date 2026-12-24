import { LinearGradient } from 'expo-linear-gradient';
import { BookmarkSimple, Sparkle } from 'phosphor-react-native';
import { useCallback, useState } from 'react';
import { FlatList, NativeScrollEvent, NativeSyntheticEvent, Platform, Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native';

import { useRemote } from '../../hooks/useRemote';
import { getLooks } from '../../services/explore';
import { toggleMoodboard, useMoodboard } from '../../store/moodboard';
import { brand } from '../../theme/colors';
import { useTheme } from '../../theme/theme';
import type { Look } from '../../types/explore';
import { openCollection } from '../../utils/nav';
import { PressableScale } from '../common/PressableScale';
import { ArtImage } from '../home/ArtImage';
import { RemoteSection } from '../home/RemoteSection';
import { SectionHeader } from '../home/SectionHeader';

const MARGIN = 20;
const serif = Platform.select({ ios: 'Georgia', android: 'serif', default: 'Georgia, serif' });

function LookSlide({ look, width, height }: { look: Look; width: number; height: number }) {
  const { colors } = useTheme();
  const saved = useMoodboard().some((l) => l.id === look.id);
  return (
    <View style={{ width, paddingHorizontal: MARGIN }}>
      <View style={[styles.card, { height }]}>
        <ArtImage image={look} icon={Sparkle} iconSize={56} label={look.title} style={StyleSheet.absoluteFill} />
        <LinearGradient colors={['transparent', brand.navy + 'E6']} locations={[0.25, 1]} style={StyleSheet.absoluteFill} />
        <View style={styles.text}>
          <Text style={styles.sub}>{look.subtitle}</Text>
          <Text accessibilityRole="header" style={[styles.title, { fontFamily: serif }]}>{look.title}</Text>
          <PressableScale onPress={() => openCollection(`look-${look.id}`, look.title)} accessibilityRole="button" style={[styles.cta, { backgroundColor: colors.accent }]}>
            <Text style={styles.ctaText}>{look.cta}</Text>
          </PressableScale>
        </View>
        <Pressable hitSlop={8} onPress={() => toggleMoodboard({ id: look.id, title: look.title, imageUrl: look.imageUrl, imageKey: look.imageKey })} accessibilityRole="button" accessibilityLabel={saved ? 'Remove from moodboard' : 'Save to moodboard'} style={styles.save}>
          <BookmarkSimple size={18} weight={saved ? 'fill' : 'regular'} color={colors.accent} />
        </Pressable>
      </View>
    </View>
  );
}

export function ExploreHeroBanner() {
  const state = useRemote(getLooks);
  const { width: W } = useWindowDimensions();
  const height = Math.round((W - MARGIN * 2) * 0.72);
  const [index, setIndex] = useState(0);
  const { colors } = useTheme();
  const onEnd = useCallback((e: NativeSyntheticEvent<NativeScrollEvent>) => setIndex(Math.round(e.nativeEvent.contentOffset.x / W)), [W]);

  return (
    <View>
      <SectionHeader title="Style of the Day" icon={Sparkle} onViewAll={() => openCollection('style-of-the-day', 'Style of the Day')} actionLabel="See All" />
      <RemoteSection state={state} skeletonHeight={height} empty={{ icon: Sparkle, title: 'No looks today yet' }}>
        {(looks) => (
          <View>
            <FlatList
              data={looks}
              keyExtractor={(l) => l.id}
              horizontal
              pagingEnabled
              showsHorizontalScrollIndicator={false}
              onMomentumScrollEnd={onEnd}
              getItemLayout={(_, i) => ({ length: W, offset: W * i, index: i })}
              renderItem={({ item }) => <LookSlide look={item} width={W} height={height} />}
            />
            {looks.length > 1 ? (
              <View style={styles.dots}>
                {looks.map((l, i) => (
                  <View key={l.id} style={[styles.dot, { width: i === index ? 20 : 8, backgroundColor: i === index ? colors.accent : colors.border }]} />
                ))}
              </View>
            ) : null}
          </View>
        )}
      </RemoteSection>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { borderRadius: 26, overflow: 'hidden', justifyContent: 'flex-end' },
  text: { padding: 18, gap: 4 },
  sub: { color: 'rgba(255,255,255,0.9)', fontSize: 12.5, fontWeight: '600', letterSpacing: 0.4 },
  title: { color: '#fff', fontSize: 28, lineHeight: 33, fontWeight: '700' },
  cta: { alignSelf: 'flex-start', height: 40, paddingHorizontal: 20, borderRadius: 20, alignItems: 'center', justifyContent: 'center', marginTop: 8 },
  ctaText: { color: '#fff', fontWeight: '800', fontSize: 14 },
  save: { position: 'absolute', top: 12, right: 12, width: 36, height: 36, borderRadius: 18, backgroundColor: 'rgba(255,255,255,0.92)', alignItems: 'center', justifyContent: 'center' },
  dots: { flexDirection: 'row', justifyContent: 'center', gap: 6, marginTop: 10 },
  dot: { height: 8, borderRadius: 4 },
});
