import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import '../src/services/auth';
import { colors } from '../src/theme/colors';
import { useTheme } from '../src/theme/theme';

// Keep the native splash up until the video's first frame is ready.
SplashScreen.preventAutoHideAsync().catch(() => {});

export default function RootLayout() {
  const theme = useTheme();
  return (
    <SafeAreaProvider>
      <StatusBar style={theme.isDark ? 'light' : 'dark'} />
      <Stack
        screenOptions={{
          headerShown: false,
          animation: 'fade',
          gestureEnabled: false,
          contentStyle: { backgroundColor: theme.colors.background },
        }}
      >
        {/* Opening video keeps its own light backdrop (matches the video exactly). */}
        <Stack.Screen name="index" options={{ contentStyle: { backgroundColor: colors.splashBackground } }} />
        <Stack.Screen name="welcome" />
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="search" options={{ animation: 'slide_from_right', gestureEnabled: true }} />
        <Stack.Screen name="login" options={{ animation: 'slide_from_right', gestureEnabled: true }} />
        <Stack.Screen name="profile/edit-profile" options={{ animation: 'slide_from_right', gestureEnabled: true }} />
        <Stack.Screen name="profile/[slug]" options={{ animation: 'slide_from_right', gestureEnabled: true }} />
        <Stack.Screen name="product/[id]" options={{ animation: 'slide_from_right', gestureEnabled: true }} />
        <Stack.Screen name="reel/[id]" options={{ animation: 'slide_from_bottom', gestureEnabled: true }} />
        <Stack.Screen name="combo/[reelId]" options={{ animation: 'slide_from_right', gestureEnabled: true }} />
        <Stack.Screen name="discover/style-match" options={{ animation: 'slide_from_right', gestureEnabled: true }} />
        <Stack.Screen name="discover/battles" options={{ animation: 'slide_from_right', gestureEnabled: true }} />
        <Stack.Screen name="discover/moodboard" options={{ animation: 'slide_from_right', gestureEnabled: true }} />
        <Stack.Screen name="discover/shop-the-reel" options={{ animation: 'slide_from_right', gestureEnabled: true }} />
        <Stack.Screen name="checkout/address" options={{ animation: 'slide_from_right', gestureEnabled: true }} />
        <Stack.Screen name="checkout/address-form" options={{ animation: 'slide_from_right', gestureEnabled: true }} />
        <Stack.Screen name="checkout/address-map" options={{ animation: 'slide_from_right', gestureEnabled: true }} />
        <Stack.Screen name="checkout/summary" options={{ animation: 'slide_from_right', gestureEnabled: true }} />
        <Stack.Screen name="checkout/payment" options={{ animation: 'slide_from_right', gestureEnabled: true }} />
        {/* No swipe-back: returning to payment after an order exists would invite a duplicate attempt. */}
        <Stack.Screen name="checkout/confirmation" options={{ animation: 'fade', gestureEnabled: false }} />
      </Stack>
    </SafeAreaProvider>
  );
}
