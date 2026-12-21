import { Image, StyleSheet, View } from 'react-native';

import { useTheme } from '../../theme/theme';

const SOURCE = require('../../assets/images/slicko-logo-full.png');
/** Same artwork with only the flat white backdrop removed — for tinted surfaces (light mode home). */
const SOURCE_TRANSPARENT = require('../../assets/images/slicko-logo-full-transparent.png');
/** Transparent dark-mode variant: original gradient and orange accents, white wordmark. */
const SOURCE_DARK = require('../../assets/images/slicko-logo-full-dark.png');

/**
 * The supplied logo file is NEVER altered. It is displayed unmodified; this
 * component only masks the artwork's empty margin (display crop) so the logo
 * aligns with the layout grid. Proportions are preserved exactly.
 */
const FULL_W = 2172;
const FULL_H = 724;
const BOX = { x: 296, y: 126, w: 1582, h: 470 }; // visible artwork bounds inside the file

type Props = { width?: number; /** Use the background-free copy on tinted (non-white) surfaces. */ transparent?: boolean };

export function Logo({ width = 112, transparent = false }: Props) {
  const { isDark } = useTheme();
  const k = width / BOX.w;
  const height = BOX.h * k;

  return (
    <View accessible accessibilityRole="image" accessibilityLabel="SLICKO">
      <View style={{ width, height, overflow: 'hidden' }}>
        <Image
          source={isDark ? SOURCE_DARK : transparent ? SOURCE_TRANSPARENT : SOURCE}
          resizeMode="stretch"
          style={[styles.img, { width: FULL_W * k, height: FULL_H * k, left: -BOX.x * k, top: -BOX.y * k }]}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({ img: { position: 'absolute' } });
