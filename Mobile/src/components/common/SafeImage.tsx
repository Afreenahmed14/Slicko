import { ImageSquare } from 'phosphor-react-native';
import { useEffect, useState } from 'react';
import { Image, StyleProp, StyleSheet, View, ViewStyle } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';

import { useTheme } from '../../theme/theme';

type Props = { uri?: string | null; style?: StyleProp<ViewStyle>; label?: string };

/** Remote-only image used by search results, with a neutral fallback on failure/missing URL. */
export function SafeImage({ uri, style, label }: Props) {
  const { colors } = useTheme();
  const normalizedUri = uri?.trim() || undefined;
  const [failed, setFailed] = useState(false);
  const opacity = useSharedValue(0);
  const anim = useAnimatedStyle(() => ({ opacity: opacity.value }));

  // Search lists recycle cards; reset image state when a result gets a new URL.
  useEffect(() => {
    setFailed(false);
    opacity.value = 0;
  }, [normalizedUri, opacity]);

  return (
    <View style={[{ backgroundColor: colors.surfaceMuted, overflow: 'hidden' }, style]}>
      {!normalizedUri || failed ? (
        <View style={styles.fallback} accessibilityLabel={label ? `${label} (image unavailable)` : 'Image unavailable'}>
          <ImageSquare size={28} color={colors.textMuted} weight="light" />
        </View>
      ) : (
        <Animated.View style={[StyleSheet.absoluteFill, anim]}>
          <Image
            source={{ uri: normalizedUri }}
            style={StyleSheet.absoluteFill}
            resizeMode="cover"
            accessibilityLabel={label}
            onLoad={() => (opacity.value = withTiming(1, { duration: 280 }))}
            onError={() => setFailed(true)}
          />
        </Animated.View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({ fallback: { flex: 1, alignItems: 'center', justifyContent: 'center' } });
