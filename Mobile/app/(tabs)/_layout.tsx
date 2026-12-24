import { Tabs, router } from 'expo-router';
import { useEffect } from 'react';
import { useAuth } from '../../src/store/auth';
import { View } from 'react-native';

import { GlobalHeader } from '../../src/components/header/GlobalHeader';
import { FloatingTabBar } from '../../src/components/navigation/FloatingTabBar';
import { useTheme } from '../../src/theme/theme';

/**
 * Every customer screen lives here, so the floating glass header and the floating tab bar are
 * rendered exactly once and are identical everywhere. Wishlist and Notifications are real
 * routes of this navigator but hidden from the bar (`href: null`): they are opened from the header.
 */
export default function TabsLayout() {
  const { colors } = useTheme();
  const { role, hydrated } = useAuth();
  useEffect(() => {
    if (hydrated && role === 'seller') router.replace('/seller-dashboard');
    else if (hydrated && role === 'admin') router.replace('/admin-dashboard');
  }, [hydrated, role]);

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <Tabs
        tabBar={(props) => <FloatingTabBar {...props} />}
        screenOptions={{
          headerShown: false,
          // The scene fills the whole navigator, so screen content (and each screen's own canvas)
          // renders underneath the floating header and dock. Clearance is applied inside each
          // screen's scroll content (`contentTop` / `screenBottomInset`), never as scene padding.
          sceneStyle: { backgroundColor: colors.background },
        }}
      >
        {/* Order here = order in the bar: Home · Vibes · Explore (centre) · Cart · Profile */}
        <Tabs.Screen name="home" options={{ title: 'Home' }} />
        <Tabs.Screen name="vibes" options={{ title: 'Vibes' }} />
        <Tabs.Screen name="explore" options={{ title: 'Explore' }} />
        <Tabs.Screen name="cart" options={{ title: 'Cart' }} />
        <Tabs.Screen name="profile" options={{ title: 'Profile' }} />
        <Tabs.Screen name="wishlist" options={{ title: 'Wishlist', href: null }} />
        <Tabs.Screen name="notifications" options={{ title: 'Notifications', href: null }} />
      </Tabs>
      <GlobalHeader />
    </View>
  );
}
