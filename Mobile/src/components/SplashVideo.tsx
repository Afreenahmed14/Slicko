import { useEventListener } from 'expo';
import { useVideoPlayer, VideoView } from 'expo-video';
import * as SplashScreen from 'expo-splash-screen';
import { useCallback, useEffect, useRef } from 'react';
import { StyleSheet, View } from 'react-native';

import { colors } from '../theme/colors';

const SOURCE = require('../assets/animations/slicko-opening.mp4');

/** Clip is ~3s. If nothing happens by then, something is wrong — move on. */
const FAILSAFE_MS = 8000;

type Props = {
  /** Called exactly once, on finish or on any playback failure. */
  onFinish: () => void;
};

export function SplashVideo({ onFinish }: Props) {
  const finished = useRef(false);
  const started = useRef(false);

  const finish = useCallback(() => {
    if (finished.current) return;
    finished.current = true;
    onFinish();
  }, [onFinish]);

  const player = useVideoPlayer(SOURCE, (p) => {
    p.loop = false;
    p.muted = false;
    p.volume = 1.0;
    p.play();
  });

  // Normal completion.
  useEventListener(player, 'playToEnd', finish);

  // Loading / playback errors -> skip straight to the welcome screen.
  useEventListener(player, 'statusChange', ({ status, error }) => {
    if (status === 'readyToPlay' && !finished.current) {
      // Some platforms ignore play() issued before the view/source is ready.
      player.play();
    }
    if (status === 'error') {
      console.warn('[SplashVideo] playback error:', error?.message);
      SplashScreen.hideAsync().catch(() => {});
      finish();
    }
  });

  // Fail-safe: never leave the user stuck on the splash.
  useEffect(() => {
    const t = setTimeout(finish, FAILSAFE_MS);
    return () => clearTimeout(t);
  }, [finish]);

  // Hide the native splash only once the first video frame is on screen,
  // so there is no blank flash between the two.
  const onFirstFrameRender = useCallback(() => {
    if (started.current) return;
    started.current = true;
    SplashScreen.hideAsync().catch(() => {});
    player.play();
  }, [player]);

  return (
    <View style={styles.container}>
      <VideoView
        player={player}
        style={styles.video}
        contentFit="contain"
        nativeControls={false}
        allowsPictureInPicture={false}
        onFirstFrameRender={onFirstFrameRender}
        pointerEvents="none"
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.splashBackground,
    alignItems: 'center',
    justifyContent: 'center',
  },
  video: {
    width: '100%',
    height: '100%',
    backgroundColor: colors.splashBackground,
  },
});
