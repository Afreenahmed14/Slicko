import { LinearGradient } from 'expo-linear-gradient';
import { useEvent } from 'expo';
import { VideoView, useVideoPlayer } from 'expo-video';
import { ArrowRight, BookmarkSimple, ChatCircle, FilmReel, Heart, MusicNotes, Play, ShareNetwork } from 'phosphor-react-native';
import { memo, useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, Alert, Image, Platform, Pressable, Share, StyleSheet, Text, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSequence, withSpring, withTiming } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { PressableScale } from '../common/PressableScale';
import { compact } from '../explore/TrendingLooks';
import { ArtImage } from '../home/ArtImage';
import { GLASS, ON_LIGHT_MUTED, buzz, serif } from './vibesUi';
import { isFollowing, isLiked, likeCount, toggleFollow, toggleLike, vibesEngagement } from '../../store/vibesEngagement';
import { toggleMoodboard, useMoodboard } from '../../store/moodboard';
import { brand } from '../../theme/colors';
import type { Reel } from '../../types/explore';

/** If a platform never reports the first frame, reveal the video this long after it reports `readyToPlay`. */
const REVEAL_FALLBACK_MS = 700;

/**
 * Mounted ONLY for the active reel, so at most one decoder exists at a time.
 * Shows a spinner over the poster until the first frame, cross-fades in, reports failures to the parent
 * (which owns the retry UI, because it must sit above the tap-to-pause layer) and releases on unmount.
 */
function ReelPlayer({ uri, playing, onFail }: { uri: string; playing: boolean; onFail: () => void }) {
  const player = useVideoPlayer(uri, (p) => { p.loop = true; });
  const { status } = useEvent(player, 'statusChange', { status: player.status });
  const [revealed, setRevealed] = useState(false);
  const fade = useSharedValue(0);
  const fadeStyle = useAnimatedStyle(() => ({ opacity: fade.value }));
  const reveal = useCallback(() => { setRevealed(true); fade.set(withTiming(1, { duration: 260 })); }, [fade]);
  const failed = status === 'error';

  useEffect(() => { if (!failed) { if (playing) player.play(); else player.pause(); } }, [player, playing, failed]);
  // Silence audio the moment this reel stops being the active one (unmount), before the native player is released.
  useEffect(() => () => { try { player.pause(); } catch { /* player already released */ } }, [player]);
  useEffect(() => {
    const sub = player.addListener('statusChange', ({ status: s }) => { if (s === 'error') onFail(); });
    return () => sub.remove();
  }, [player, onFail]);
  useEffect(() => {
    if (status !== 'readyToPlay') return;
    const t = setTimeout(reveal, REVEAL_FALLBACK_MS);
    return () => clearTimeout(t);
  }, [status, reveal]);

  if (failed) return null;
  return (
    <>
      <Animated.View style={[StyleSheet.absoluteFill, fadeStyle]} pointerEvents="none">
        <VideoView
          player={player}
          style={StyleSheet.absoluteFill}
          contentFit="cover"
          nativeControls={false}
          allowsPictureInPicture={false}
          // TextureView follows view transforms/opacity inside a scrolling list; the default SurfaceView can lag or ignore the fade.
          surfaceType={Platform.OS === 'android' ? 'textureView' : undefined}
          onFirstFrameRender={reveal}
        />
      </Animated.View>
      {!revealed ? <View style={styles.loading} pointerEvents="none"><ActivityIndicator color="#fff" /></View> : null}
    </>
  );
}

function Rail({ icon: I, label, active, activeColor = '#FF4D83', onPress, a11y }: { icon: typeof Heart; label?: string | null; active?: boolean; activeColor?: string; onPress: () => void; a11y: string }) {
  const s = useSharedValue(1);
  const anim = useAnimatedStyle(() => ({ transform: [{ scale: s.value }] }));
  return (
    <Pressable
      onPress={() => { buzz(); s.set(withSequence(withSpring(1.28, { damping: 6, stiffness: 380 }), withSpring(1, { damping: 10 }))); onPress(); }}
      accessibilityRole="button" accessibilityLabel={a11y} accessibilityState={{ selected: !!active }} hitSlop={6} style={styles.railBtn}
    >
      <Animated.View style={[styles.railIcon, anim]}><I size={24} weight={active ? 'fill' : 'regular'} color={active ? activeColor : '#fff'} /></Animated.View>
      {label ? <Text style={styles.railText}>{label}</Text> : null}
    </Pressable>
  );
}

/**
 * `width`/`height` are the measured pager viewport. `active` = this is the current reel (it owns the decoder);
 * `suspended` = screen blurred or app backgrounded (the active reel stays mounted but paused).
 */
type Props = { reel: Reel; width: number; height: number; active: boolean; suspended: boolean; onShop: (reel: Reel) => void };

export const ReelItem = memo(function ReelItem({ reel, width, height, active, suspended, onShop }: Props) {
  const insets = useSafeAreaInsets();
  // True 9:16 stage: full-bleed on phones, centred (never stretched/cropped hard) on tablets and web.
  const stageW = Math.min(width, Math.round(height * 9 / 16));
  const eng = vibesEngagement.use();
  const saved = useMoodboard().some((i) => i.id === `reel-${reel.id}`);
  const [paused, setPaused] = useState(false);
  const [videoFailed, setVideoFailed] = useState(false);
  const [videoAttempt, setVideoAttempt] = useState(0);
  const onVideoFail = useCallback(() => setVideoFailed(true), []);
  const retryVideo = useCallback(() => { setVideoFailed(false); setVideoAttempt((a) => a + 1); }, []);
  const flash = useSharedValue(0);
  const flashStyle = useAnimatedStyle(() => ({ opacity: flash.value, transform: [{ scale: 0.8 + flash.value * 0.2 }] }));
  // Info + CTA ease in when the reel becomes the active one.
  const enter = useSharedValue(active ? 1 : 0);
  useEffect(() => { enter.set(withTiming(active ? 1 : 0, { duration: active ? 420 : 140 })); }, [active, enter]);
  const enterStyle = useAnimatedStyle(() => ({ opacity: enter.value, transform: [{ translateY: (1 - enter.value) * 14 }] }));
  // Every reel starts playing when it becomes active (render-time reset; avoids setState inside an effect).
  const [wasActive, setWasActive] = useState(active);
  if (wasActive !== active) { setWasActive(active); if (!active) { setPaused(false); setVideoFailed(false); } }

  const liked = isLiked(eng, reel);
  const likes = likeCount(eng, reel);
  const following = isFollowing(eng, reel);
  const pieces = reel.products.length;
  const tap = () => { setPaused((p) => !p); flash.set(withSequence(withTiming(1, { duration: 120 }), withTiming(0, { duration: 650 }))); };

  return (
    <View style={{ height, backgroundColor: brand.navy, alignItems: 'center' }}>
      <View style={{ width: stageW, height }}>
        <ArtImage image={reel} icon={FilmReel} iconSize={64} style={StyleSheet.absoluteFill} />
        {active && reel.videoUrl && !videoFailed ? <ReelPlayer key={videoAttempt} uri={reel.videoUrl} playing={!paused && !suspended} onFail={onVideoFail} /> : null}
        <Pressable style={StyleSheet.absoluteFill} onPress={tap} accessibilityRole="button" accessibilityLabel={paused ? 'Play reel' : 'Pause reel'} />
        {active && videoFailed ? (
          <Pressable onPress={retryVideo} accessibilityRole="button" accessibilityLabel="Couldn’t play this reel. Try again" style={styles.err}>
            <Play size={14} weight="fill" color="#fff" /><Text style={styles.naText}>Couldn’t play this reel · Tap to retry</Text>
          </Pressable>
        ) : null}
        {/* Gradients stay short so the model and outfit remain the focus. */}
        <LinearGradient colors={['rgba(8,15,43,0.55)', 'transparent']} style={[styles.topShade, { height: insets.top + 90 }]} pointerEvents="none" />
        <LinearGradient colors={['transparent', 'rgba(8,15,43,0.38)', 'rgba(8,15,43,0.86)']} locations={[0, 0.55, 1]} style={styles.bottomShade} pointerEvents="none" />
        <Animated.View style={[styles.flash, flashStyle]} pointerEvents="none"><Play size={32} weight="fill" color="#fff" /></Animated.View>
        {!reel.videoUrl ? <View style={styles.na} pointerEvents="none"><Play size={14} weight="fill" color="#fff" /><Text style={styles.naText}>Video isn’t available yet</Text></View> : null}

        <Animated.View style={[styles.bottom, { paddingBottom: insets.bottom + 12 }, enterStyle]} pointerEvents="box-none">
          <View style={styles.mainRow} pointerEvents="box-none">
            <View style={styles.info} pointerEvents="box-none">
              {reel.creator ? (
                <View style={styles.creatorRow}>
                  <LinearGradient colors={[brand.gradientPink, brand.orange]} style={styles.ring}>
                    <View style={styles.ringGap}>
                      {reel.creator.avatarUrl ? <Image source={{ uri: reel.creator.avatarUrl }} style={styles.avatar} /> : (
                        <LinearGradient colors={[brand.gradientPink, brand.orange]} style={[styles.avatar, styles.avatarFallback]}><Text style={styles.avatarText}>{reel.creator.name.slice(0, 1).toUpperCase()}</Text></LinearGradient>
                      )}
                    </View>
                  </LinearGradient>
                  <View style={{ flexShrink: 1 }}>
                    <Text numberOfLines={1} style={styles.creatorName}>{reel.creator.name}</Text>
                    {reel.creator.handle ? <Text numberOfLines={1} style={styles.handle}>{reel.creator.handle}</Text> : null}
                  </View>
                  <PressableScale onPress={() => { buzz(); toggleFollow(reel); }} accessibilityRole="button" accessibilityLabel={following ? `Unfollow ${reel.creator.name}` : `Follow ${reel.creator.name}`} accessibilityState={{ selected: following }} style={[styles.follow, following && styles.following]}>
                    <Text style={styles.followText}>{following ? 'Following' : 'Follow'}</Text>
                  </PressableScale>
                </View>
              ) : null}
              <Text numberOfLines={2} style={styles.title} accessibilityRole="header">{reel.title}</Text>
              {reel.caption ? <Text numberOfLines={2} style={styles.caption}>{reel.caption}</Text> : null}
              <View style={styles.metaRow}>
                <Text style={styles.views}>{compact(reel.views)} views</Text>
                {reel.audio ? <View style={styles.audio}><MusicNotes size={11} weight="fill" color="#fff" /><Text numberOfLines={1} style={styles.audioText}>{reel.audio.title}{reel.audio.artist ? ` · ${reel.audio.artist}` : ''}</Text></View> : null}
              </View>
            </View>

            <View style={styles.rail}>
              <Rail icon={Heart} active={liked} a11y={liked ? 'Unlike reel' : 'Like reel'} label={likes != null ? compact(likes) : 'Like'} onPress={() => toggleLike(reel)} />
              <Rail icon={ChatCircle} a11y="Comments" label={reel.engagement?.comments != null ? compact(reel.engagement.comments) : 'Comment'} onPress={() => Alert.alert('Comments', 'Comments aren’t available yet.')} />
              <Rail icon={BookmarkSimple} active={saved} activeColor="#FFD1E5" a11y={saved ? 'Remove from moodboard' : 'Save to moodboard'} label={saved ? 'Saved' : 'Save'} onPress={() => toggleMoodboard({ id: `reel-${reel.id}`, title: reel.title, imageUrl: reel.imageUrl, imageKey: reel.imageKey, kind: 'reel', sourceId: reel.id })} />
              <Rail icon={ShareNetwork} a11y="Share reel" label="Share" onPress={() => { Share.share({ message: `${reel.title} — discover it on SLICKO` }).catch(() => {}); }} />
            </View>
          </View>

          {/* Outfit-discovery CTA: a light, compact bar that previews the pieces without covering the model. */}
          {pieces > 0 ? (
            <PressableScale
              onPress={() => { buzz('medium'); onShop(reel); }}
              accessibilityRole="button" accessibilityLabel={`Shop this look, ${pieces} pieces`}
              accessibilityHint="Opens the complete outfit shopping page"
              style={styles.cta}
            >
              <View style={styles.thumbs}>
                {reel.products.slice(0, 3).map((p, i) => (
                  <ArtImage key={p.id} image={p} studio label={p.name} style={[styles.thumb, i > 0 && { marginLeft: -12 }]} />
                ))}
              </View>
              <View style={{ flex: 1, minWidth: 0 }}>
                <Text numberOfLines={1} style={styles.ctaTitle}>VIEW THE INSPIRED LOOK</Text>
                <Text numberOfLines={1} style={styles.ctaSub}>{pieces} style picks · external catalogue preview</Text>
              </View>
              <LinearGradient colors={[brand.gradientPink, brand.orange]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.ctaArrow}>
                <ArrowRight size={18} weight="bold" color="#fff" />
              </LinearGradient>
            </PressableScale>
          ) : (
            <View style={[styles.cta, { opacity: 0.78 }]}>
              <View style={{ flex: 1, minWidth: 0 }}>
                <Text numberOfLines={1} style={styles.ctaTitle}>FASHION INSPIRATION</Text>
                <Text numberOfLines={1} style={styles.ctaSub}>Outfit picks are temporarily unavailable</Text>
              </View>
            </View>
          )}
        </Animated.View>
      </View>
    </View>
  );
});

const styles = StyleSheet.create({
  topShade: { position: 'absolute', top: 0, left: 0, right: 0 },
  bottomShade: { position: 'absolute', left: 0, right: 0, bottom: 0, height: '46%' },
  flash: { position: 'absolute', alignSelf: 'center', top: '44%', width: 72, height: 72, borderRadius: 36, backgroundColor: GLASS.bg, alignItems: 'center', justifyContent: 'center' },
  na: { position: 'absolute', top: '38%', alignSelf: 'center', flexDirection: 'row', gap: 8, alignItems: 'center', backgroundColor: GLASS.bg, paddingHorizontal: 14, height: 36, borderRadius: 18 },
  err: { position: 'absolute', top: '38%', alignSelf: 'center', flexDirection: 'row', gap: 8, alignItems: 'center', backgroundColor: GLASS.bg, paddingHorizontal: 14, height: 36, borderRadius: 18 },
  loading: { ...StyleSheet.absoluteFill, alignItems: 'center', justifyContent: 'center' },
  naText: { color: '#fff', fontWeight: '600', fontSize: 13 },

  bottom: { position: 'absolute', left: 0, right: 0, bottom: 0, paddingHorizontal: 16, gap: 14 },
  mainRow: { flexDirection: 'row', alignItems: 'flex-end', gap: 12 },
  info: { flex: 1, minWidth: 0, gap: 8 },
  rail: { alignItems: 'center', gap: 12, paddingBottom: 2 },
  railBtn: { alignItems: 'center', minWidth: 48 },
  railIcon: { width: 44, height: 44, borderRadius: 22, backgroundColor: 'rgba(8,15,43,0.30)', alignItems: 'center', justifyContent: 'center' },
  railText: { color: '#fff', fontSize: 11, fontWeight: '700', marginTop: 3, textShadowColor: 'rgba(0,0,0,0.5)', textShadowRadius: 4 },

  creatorRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  ring: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
  ringGap: { width: 40, height: 40, borderRadius: 20, backgroundColor: brand.navy, alignItems: 'center', justifyContent: 'center' },
  avatar: { width: 36, height: 36, borderRadius: 18 },
  avatarFallback: { alignItems: 'center', justifyContent: 'center' },
  avatarText: { color: '#fff', fontWeight: '800', fontSize: 14 },
  creatorName: { color: '#fff', fontWeight: '700', fontSize: 14, letterSpacing: 0.1 },
  handle: { color: 'rgba(255,255,255,0.72)', fontSize: 11.5, marginTop: 1 },
  follow: { height: 28, paddingHorizontal: 13, borderRadius: 14, borderWidth: 1, borderColor: 'rgba(255,255,255,0.85)', alignItems: 'center', justifyContent: 'center' },
  following: { backgroundColor: 'rgba(255,255,255,0.16)', borderColor: 'rgba(255,255,255,0.35)' },
  followText: { color: '#fff', fontSize: 11.5, fontWeight: '700', letterSpacing: 0.2 },

  title: { color: '#fff', fontFamily: serif, fontSize: 22, lineHeight: 27, fontWeight: '700', letterSpacing: -0.3 },
  caption: { color: 'rgba(255,255,255,0.85)', fontSize: 13, lineHeight: 18 },
  metaRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  views: { color: 'rgba(255,255,255,0.78)', fontSize: 12, fontWeight: '600' },
  audio: { flexDirection: 'row', alignItems: 'center', gap: 5, flexShrink: 1, backgroundColor: 'rgba(255,255,255,0.14)', borderRadius: 12, paddingHorizontal: 9, height: 24 },
  audioText: { color: '#fff', fontSize: 11, fontWeight: '600', flexShrink: 1 },

  cta: { height: 64, borderRadius: 32, paddingLeft: 14, paddingRight: 10, flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: 'rgba(255,255,255,0.96)' },
  thumbs: { flexDirection: 'row', alignItems: 'center' },
  thumb: { width: 38, height: 38, borderRadius: 19, borderWidth: 2, borderColor: '#fff' },
  ctaTitle: { color: brand.navy, fontSize: 14, fontWeight: '800', letterSpacing: 1.2 },
  ctaSub: { color: ON_LIGHT_MUTED, fontSize: 11.5, fontWeight: '600', marginTop: 1 },
  ctaArrow: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
});
