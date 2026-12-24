import { Redirect, useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useCallback, useRef } from 'react';

import { SplashVideo } from '../src/components/SplashVideo';
import { hasOpeningPlayed, markOpeningPlayed } from '../src/launchState';

export default function OpeningScreen() {
  const router = useRouter();
  const navigated = useRef(false);

  const goToWelcome = useCallback(() => {
    if (navigated.current) return; // navigate only once
    navigated.current = true;
    markOpeningPlayed();
    router.replace('/welcome'); // replace: no way to go "back" into the splash
  }, [router]);

  // Already played during this launch -> never show it again.
  if (hasOpeningPlayed()) return <Redirect href="/welcome" />;

  return (
    <>
      <StatusBar style="dark" />
      <SplashVideo onFinish={goToWelcome} />
    </>
  );
}
