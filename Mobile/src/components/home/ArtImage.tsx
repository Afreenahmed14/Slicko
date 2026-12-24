import { LinearGradient } from 'expo-linear-gradient';
import type { Icon } from 'phosphor-react-native';
import { Sparkle } from 'phosphor-react-native';
import { memo, useState } from 'react';
import { Image, ImageSourcePropType, StyleProp, StyleSheet, View, ViewStyle } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';

import { IMG } from '../../data/images';
import Svg, { Defs, RadialGradient, Rect, Stop } from 'react-native-svg';

import { brand, studioBackdrop } from '../../theme/colors';

export type ImageRef = { imageUrl?: string | null; imageKey?: string };

/** Resolve a bundled asset only; remote URLs are handled separately for fallback support. */
export const resolveImage = ({ imageKey }: ImageRef): ImageSourcePropType | undefined =>
  imageKey ? IMG[imageKey] : undefined;

type Props = {
  image?: ImageRef;
  style?: StyleProp<ViewStyle>;
  label?: string;
  icon?: Icon;
  iconSize?: number;
  /**
   * Product-photography mode: champagne backdrop with soft radial light instead of the brand-tinted tile.
   * Remote product images (transparent cutouts) are shown with `contain` + a little breathing room so they
   * are never cropped; bundled opaque photographs keep `cover`. Off by default, so every other use is unchanged.
   */
  studio?: boolean;
};

/**
 * Hybrid image renderer:
 * 1) Try the backend imageUrl (normally a Cloudinary HTTPS delivery URL).
 * 2) If it fails, fall back to the bundled imageKey.
 * 3) If neither image is available, retain the existing branded placeholder.
 *
 * The wrapper/layout and resizeMode are unchanged so existing cards keep their geometry.
 */
export const ArtImage = memo(function ArtImage(props: Props) {
  // Remount when the source changes, so a recycled card never inherits failure or fade state.
  return <ArtImageView key={`${props.image?.imageUrl ?? ''}|${props.image?.imageKey ?? ''}`} {...props} />;
});

function ArtImageView({ image, style, label, icon: IconCmp = Sparkle, iconSize = 30, studio }: Props) {
  const imageUrl = image?.imageUrl?.trim() || undefined;
  const localSource = image ? resolveImage(image) : undefined;
  const [remoteFailed, setRemoteFailed] = useState(false);
  const [localFailed, setLocalFailed] = useState(false);
  const opacity = useSharedValue(0);
  const fade = useAnimatedStyle(() => ({ opacity: opacity.value }));

  const usingRemote = !!imageUrl && !remoteFailed;
  const source: ImageSourcePropType | undefined = usingRemote
    ? { uri: imageUrl }
    : localSource && !localFailed
      ? localSource
      : undefined;
  const showPhoto = !!source;

  const handleError = () => {
    if (usingRemote) setRemoteFailed(true);
    else setLocalFailed(true);
  };

  return (
    <View style={[{ overflow: 'hidden' }, studio ? styles.isolated : null, style]} accessibilityLabel={label} accessibilityRole="image">
      {studio ? (
        <>
          <LinearGradient colors={[studioBackdrop.start, studioBackdrop.end]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={StyleSheet.absoluteFill} />
          {/* subtle radial light: soft highlight above centre, easing to the base gradient at the edges */}
          <Svg style={StyleSheet.absoluteFill} viewBox="0 0 100 100" preserveAspectRatio="none" pointerEvents="none">
            <Defs>
              <RadialGradient id="studioLight" cx="50" cy="38" rx="62" ry="58" gradientUnits="userSpaceOnUse">
                <Stop offset="0" stopColor="#FFFFFF" stopOpacity={0.24} />
                <Stop offset="0.6" stopColor="#FFFFFF" stopOpacity={0.07} />
                <Stop offset="1" stopColor="#FFFFFF" stopOpacity={0} />
              </RadialGradient>
            </Defs>
            <Rect x="0" y="0" width="100" height="100" fill="url(#studioLight)" />
          </Svg>
          {!showPhoto ? (
            <View style={styles.center}>
              <IconCmp size={iconSize} weight="duotone" color={brand.pink} style={{ opacity: 0.55 }} />
            </View>
          ) : null}
        </>
      ) : (
        <LinearGradient
          colors={[brand.gradientPink + '38', brand.purple + '2E', brand.orange + '2A']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.center}
        >
          {!showPhoto ? <IconCmp size={iconSize} weight="duotone" color={brand.pink} style={{ opacity: 0.55 }} /> : null}
        </LinearGradient>
      )}
      {showPhoto ? (
        <Animated.View style={[StyleSheet.absoluteFill, studio && usingRemote ? styles.studioPad : null, studio && usingRemote ? styles.multiply : null, fade]}>
          <Image
            source={source}
            resizeMode={studio && usingRemote ? 'contain' : 'cover'}
            // Bundled assets carry their pixel size; override it so the photo fits its container.
            style={styles.photo}
            accessibilityLabel={label}
            onLoad={() => (opacity.value = withTiming(1, { duration: 260 }))}
            onError={handleError}
          />
        </Animated.View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({ isolated: { isolation: 'isolate' }, multiply: { mixBlendMode: 'multiply' }, studioPad: { padding: '6%' }, photo: { position: 'absolute', top: 0, left: 0, width: '100%', height: '100%' }, center: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, alignItems: 'center', justifyContent: 'center' } });
