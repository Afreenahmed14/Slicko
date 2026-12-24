import { LinearGradient } from 'expo-linear-gradient';
import { Platform, StyleSheet, Text, useWindowDimensions, View } from 'react-native';

import { brand } from '../../theme/colors';
import { GUTTER } from '../../theme/spacing';
import type { Banner } from '../../types/home';
import { ArtImage } from './ArtImage';
import { PillCta } from './PillCta';

const serif = Platform.select({ ios: 'Georgia', android: 'serif', default: 'Georgia, serif' });

/** Large editorial promo banner (Exclusive Collections / Offers). Tint colours are brand purple/pink. */
export function BannerCard({ banner, onPress, tint = 'purple', aspect = 0.5 }: { banner: Banner; onPress: () => void; tint?: 'purple' | 'pink'; aspect?: number }) {
  const { width } = useWindowDimensions();
  const base = tint === 'purple' ? '#46205F' : '#4A0B2E'; // plum / burgundy neutrals derived from brand purple / pink
  return (
    <View style={[styles.card, { height: Math.round((width - GUTTER * 2) * aspect) }]}>
      <ArtImage image={banner} label={banner.title} style={StyleSheet.absoluteFill} iconSize={56} />
      <LinearGradient
        colors={[base + 'F5', base + 'C8', (tint === 'purple' ? brand.purple : brand.gradientPink) + '55', 'transparent']}
        locations={[0, 0.4, 0.65, 0.9]}
        start={{ x: 0, y: 0.5 }}
        end={{ x: 1, y: 0.5 }}
        style={StyleSheet.absoluteFill}
      />
      <View style={styles.text}>
        <Text accessibilityRole="header" style={[styles.title, { fontFamily: serif }]}>
          {banner.title}
        </Text>
        <Text style={styles.sub}>{banner.subtitle}</Text>
        <PillCta label={banner.cta} onPress={onPress} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { marginHorizontal: GUTTER, borderRadius: 26, overflow: 'hidden', justifyContent: 'center' },
  text: { paddingLeft: 20, width: '62%', gap: 6 },
  title: { color: '#FFFFFF', fontSize: 27, lineHeight: 31, fontWeight: '600' },
  sub: { color: 'rgba(255,255,255,0.9)', fontSize: 13, lineHeight: 17, marginBottom: 8 },
});
