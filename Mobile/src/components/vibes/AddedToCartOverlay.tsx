import { LinearGradient } from 'expo-linear-gradient';
import { Check, WarningCircle } from 'phosphor-react-native';
import { useEffect } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useReducedMotion, useSharedValue, withDelay, withSequence, withSpring, withTiming } from 'react-native-reanimated';

import { PressableScale } from '../common/PressableScale';
import { buzz } from './vibesUi';
import { brand } from '../../theme/colors';
import { elevation, useTheme } from '../../theme/theme';

type Props = { added: number; failed: { id: string; name: string; message: string }[]; onViewCart: () => void; onClose: () => void; onRetry: () => void };

/** Premium success moment after "Add selected items to cart" (also reports partial failures honestly). */
export function AddedToCartOverlay({ added, failed, onViewCart, onClose, onRetry }: Props) {
  const theme = useTheme();
  const { colors } = theme;
  const reduced = useReducedMotion();
  const card = useSharedValue(0);
  const tick = useSharedValue(0);
  const ring = useSharedValue(0);
  const ok = added > 0;
  useEffect(() => {
    card.set(withSpring(1, { damping: 14, stiffness: 180 }));
    tick.set(withDelay(180, withSequence(withSpring(1.25, { damping: 6, stiffness: 300 }), withSpring(1, { damping: 10 }))));
    if (ok && !reduced) ring.set(withDelay(240, withTiming(1, { duration: 900, easing: Easing.out(Easing.cubic) })));
    buzz(ok ? 'success' : 'medium');
  }, [card, tick, ring, ok, reduced]);
  const scrim = useAnimatedStyle(() => ({ opacity: card.value }));
  const cardStyle = useAnimatedStyle(() => ({ opacity: Math.min(1, Math.max(0, card.value * 1.6)), transform: [{ scale: 0.88 + card.value * 0.12 }, { translateY: (1 - card.value) * 16 }] }));
  const tickStyle = useAnimatedStyle(() => ({ transform: [{ scale: tick.value }] }));
  const ringStyle = useAnimatedStyle(() => ({ opacity: (1 - ring.value) * 0.55, transform: [{ scale: 1 + ring.value * 0.9 }] }));
  return (
    <Animated.View style={[styles.scrim, scrim]} accessibilityViewIsModal>
      <Animated.View style={[styles.card, elevation(theme, 3), { backgroundColor: colors.surface, borderColor: colors.border }, cardStyle]}>
        <View style={styles.badgeWrap}>
          {ok ? <Animated.View style={[styles.ring, { borderColor: colors.accent }, ringStyle]} pointerEvents="none" /> : null}
          <Animated.View style={tickStyle}>
            <LinearGradient colors={ok ? [brand.gradientPink, brand.orange] : [colors.textMuted, colors.textMuted]} style={styles.badge}>
              {ok ? <Check size={34} weight="bold" color="#fff" /> : <WarningCircle size={34} weight="bold" color="#fff" />}
            </LinearGradient>
          </Animated.View>
        </View>
        <Text style={[styles.title, { color: colors.textPrimary }]} accessibilityRole="header" accessibilityLiveRegion="polite">
          {ok ? `${added} item${added === 1 ? '' : 's'} added to your cart` : 'Couldn’t add your items'}
        </Text>
        {failed.length ? (
          <View style={{ gap: 4, alignSelf: 'stretch' }}>
            {failed.map((f) => <Text key={f.id} style={{ color: colors.accent, fontSize: 12.5, lineHeight: 17 }}>• {f.name}: {f.message}</Text>)}
          </View>
        ) : <Text style={{ color: colors.textSecondary, fontSize: 14, textAlign: 'center', lineHeight: 20 }}>Your complete look is ready for checkout.</Text>}
        {ok ? (
          <PressableScale onPress={onViewCart} accessibilityRole="button" accessibilityLabel="View cart" style={styles.primary}>
            <LinearGradient colors={[brand.gradientPink, brand.orange]} start={{ x: 0, y: 0.5 }} end={{ x: 1, y: 0.5 }} style={styles.primaryIn}><Text style={styles.primaryText}>VIEW CART</Text></LinearGradient>
          </PressableScale>
        ) : null}
        {failed.length ? <PressableScale onPress={onRetry} accessibilityRole="button" accessibilityLabel="Retry failed items" style={[styles.secondary, { borderColor: colors.accent }]}><Text style={{ color: colors.accent, fontWeight: '700' }}>Retry failed items</Text></PressableScale> : null}
        <PressableScale onPress={onClose} accessibilityRole="button" accessibilityLabel="Keep browsing" hitSlop={8}><Text style={{ color: colors.textSecondary, fontWeight: '600', fontSize: 14 }}>Keep browsing</Text></PressableScale>
      </Animated.View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  scrim: { ...StyleSheet.absoluteFill, backgroundColor: 'rgba(8,15,43,0.6)', alignItems: 'center', justifyContent: 'center', padding: 28, zIndex: 50 },
  card: { width: '100%', maxWidth: 380, borderRadius: 28, borderWidth: 1, padding: 24, alignItems: 'center', gap: 14 },
  badgeWrap: { width: 72, height: 72, alignItems: 'center', justifyContent: 'center' },
  ring: { position: 'absolute', width: 72, height: 72, borderRadius: 36, borderWidth: 2 },
  badge: { width: 72, height: 72, borderRadius: 36, alignItems: 'center', justifyContent: 'center' },
  title: { fontSize: 19, fontWeight: '800', textAlign: 'center', letterSpacing: -0.2 },
  primary: { alignSelf: 'stretch', borderRadius: 26 },
  primaryIn: { height: 52, borderRadius: 26, alignItems: 'center', justifyContent: 'center' },
  primaryText: { color: '#fff', fontWeight: '800', letterSpacing: 1.2, fontSize: 14.5 },
  secondary: { alignSelf: 'stretch', height: 46, borderRadius: 23, borderWidth: 1.5, alignItems: 'center', justifyContent: 'center' },
});
