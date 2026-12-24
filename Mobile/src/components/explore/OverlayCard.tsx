import { LinearGradient } from 'expo-linear-gradient';
import type { Icon } from 'phosphor-react-native';
import { Image as ImageIcon } from 'phosphor-react-native';
import { memo } from 'react';
import { StyleSheet, Text } from 'react-native';

import type { Tile } from '../../types/explore';
import { PressableScale } from '../common/PressableScale';
import { ArtImage } from '../home/ArtImage';

type Props = { tile: Tile; width: number; height: number; onPress: () => void; icon?: Icon; radius?: number; a11yPrefix?: string };

/** Image card with bottom scrim + label (+ optional tagline). Shared by Occasion, Aesthetic, Celebrity, Budget. */
export const OverlayCard = memo(function OverlayCard({ tile, width, height, onPress, icon = ImageIcon, radius = 20, a11yPrefix = 'Open' }: Props) {
  return (
    <PressableScale onPress={onPress} accessibilityRole="button" accessibilityLabel={`${a11yPrefix} ${tile.name}`} style={{ width, height, borderRadius: radius, overflow: 'hidden' }}>
      <ArtImage image={tile} icon={icon} style={StyleSheet.absoluteFill} iconSize={28} />
      <LinearGradient colors={['transparent', 'rgba(8,15,43,0.78)']} style={styles.shade} />
      <Text numberOfLines={2} style={styles.name}>{tile.name}</Text>
      {tile.tagline ? <Text numberOfLines={1} style={styles.tag}>{tile.tagline}</Text> : null}
    </PressableScale>
  );
});

const styles = StyleSheet.create({
  shade: { position: 'absolute', left: 0, right: 0, bottom: 0, height: '60%' },
  name: { position: 'absolute', left: 12, right: 12, bottom: 24, color: '#fff', fontSize: 15, fontWeight: '800' },
  tag: { position: 'absolute', left: 12, right: 12, bottom: 9, color: 'rgba(255,255,255,0.85)', fontSize: 11.5 },
});
