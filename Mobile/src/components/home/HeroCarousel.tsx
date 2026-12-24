import { LinearGradient } from 'expo-linear-gradient';
import { Sparkle } from 'phosphor-react-native';
import { useCallback, useEffect, useRef, useState } from 'react';
import { FlatList, NativeScrollEvent, NativeSyntheticEvent, Platform, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import Animated, { useAnimatedStyle, withSpring } from 'react-native-reanimated';

import { getHeroSlides } from '../../services/home';
import { useRemote } from '../../hooks/useRemote';
import { useTheme } from '../../theme/theme';
import type { HeroSlide } from '../../types/home';
import { openCollection } from '../../utils/nav';
import { ArtImage } from './ArtImage';
import { PillCta } from './PillCta';
import { RemoteSection } from './RemoteSection';

const MARGIN = 16;
const serifItalic = Platform.select({ ios: 'Georgia', android: 'serif', default: 'Georgia, serif' });

function Dot({ active }: { active: boolean }) {
  const { colors } = useTheme();
  const anim = useAnimatedStyle(() => ({ width: withSpring(active ? 20 : 8, { damping: 15 }) }));
  return <Animated.View style={[styles.dot, { backgroundColor: active ? colors.accent : 'rgba(255,255,255,0.92)' }, anim]} />;
}

function Slide({ slide, width, height }: { slide: HeroSlide; width: number; height: number }) {
  const { colors } = useTheme();
  return (
    <View style={{ width, paddingHorizontal: MARGIN }}>
      <View style={[styles.card, { height }]}>
        <ArtImage image={slide} label={`${slide.title} campaign`} style={StyleSheet.absoluteFill} iconSize={56} />
        <LinearGradient
          colors={[colors.burgundy + 'F2', colors.burgundy + 'D9', colors.burgundy + '66', 'transparent']}
          locations={[0, 0.38, 0.62, 0.85]}
          start={{ x: 0, y: 0.5 }}
          end={{ x: 1, y: 0.5 }}
          style={StyleSheet.absoluteFill}
        />
        <View style={styles.text}>
          <Text style={[styles.title, { fontFamily: serifItalic }]} accessibilityRole="header">
            {slide.title}
          </Text>
          <Text style={styles.sub}>{slide.subtitle}</Text>
          <PillCta label={slide.cta} onPress={() => openCollection(slide.collection, slide.title)} />
        </View>
      </View>
    </View>
  );
}

/** Swipeable campaign carousel with auto-advance (pauses while the user drags). */
export function HeroCarousel() {
  const state = useRemote(getHeroSlides);
  const { width: W } = useWindowDimensions();
  const height = Math.round((W - MARGIN * 2) * 0.54);
  const ref = useRef<FlatList<HeroSlide>>(null);
  const [index, setIndex] = useState(0);
  const dragging = useRef(false);
  const count = state.data?.length ?? 0;

  useEffect(() => {
    if (count < 2) return;
    const t = setInterval(() => {
      if (dragging.current) return;
      setIndex((i) => {
        const n = (i + 1) % count;
        ref.current?.scrollToIndex({ index: n, animated: true });
        return n;
      });
    }, 5000);
    return () => clearInterval(t);
  }, [count]);

  const onEnd = useCallback(
    (e: NativeSyntheticEvent<NativeScrollEvent>) => {
      dragging.current = false;
      setIndex(Math.round(e.nativeEvent.contentOffset.x / W));
    },
    [W],
  );

  return (
    <RemoteSection state={state} skeletonHeight={height} empty={{ icon: Sparkle, title: 'No campaigns right now' }}>
      {(slides) => (
        <View>
          <FlatList
            ref={ref}
            data={slides}
            keyExtractor={(s) => s.id}
            horizontal
            pagingEnabled
            showsHorizontalScrollIndicator={false}
            onScrollBeginDrag={() => (dragging.current = true)}
            onMomentumScrollEnd={onEnd}
            getItemLayout={(_, i) => ({ length: W, offset: W * i, index: i })}
            renderItem={({ item }) => <Slide slide={item} width={W} height={height} />}
          />
          {slides.length > 1 ? (
            <View style={styles.dots} pointerEvents="none" accessibilityLabel={`Slide ${index + 1} of ${slides.length}`}>
              {slides.map((s, i) => (
                <Dot key={s.id} active={i === index} />
              ))}
            </View>
          ) : null}
        </View>
      )}
    </RemoteSection>
  );
}

const styles = StyleSheet.create({
  card: { borderRadius: 26, overflow: 'hidden' },
  text: { flex: 1, justifyContent: 'center', paddingLeft: 20, width: '58%', gap: 6 },
  title: { color: '#FFE3EE', fontSize: 34, lineHeight: 38, fontStyle: 'italic', fontWeight: '500' },
  sub: { color: 'rgba(255,255,255,0.92)', fontSize: 13.5, lineHeight: 18, marginBottom: 8, maxWidth: 170 },
  dots: { position: 'absolute', bottom: 12, left: 0, right: 0, flexDirection: 'row', justifyContent: 'center', gap: 6 },
  dot: { height: 8, borderRadius: 4 },
});
