import { useEvent } from 'expo';
import { useVideoPlayer, VideoView } from 'expo-video';
import { WarningCircle } from 'phosphor-react-native';
import { useEffect } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { useTheme } from '../../theme/theme';

/** Product video preview. Only mounted when the product actually has a video asset. */
export function ProductVideo({ uri, active }: { uri: string; active: boolean }) {
  const { colors } = useTheme();
  const player = useVideoPlayer(uri, (p) => {
    p.loop = true;
    p.muted = true;
  });
  const { status } = useEvent(player, 'statusChange', { status: player.status });
  // Pause as soon as the customer swipes to another media type.
  useEffect(() => {
    if (!active) player.pause();
  }, [active, player]);
  if (status === 'error') {
    return (
      <View style={[styles.fill, styles.center, { backgroundColor: colors.surfaceMuted }]}>
        <WarningCircle size={28} color={colors.textMuted} />
        <Text style={{ color: colors.textMuted, marginTop: 8 }}>This video couldn’t be played.</Text>
      </View>
    );
  }
  return <VideoView player={player} style={styles.fill} nativeControls contentFit="cover" />;
}
const styles = StyleSheet.create({ fill: { flex: 1 }, center: { alignItems: 'center', justifyContent: 'center' } });
