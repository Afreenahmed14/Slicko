import { LinearGradient } from 'expo-linear-gradient';
import { BellSimple } from 'phosphor-react-native';
import { StyleSheet, View } from 'react-native';

import { EmptyState } from '../../src/components/common/EmptyState';
import { useGlobalHeaderMetrics } from '../../src/components/header/GlobalHeader';
import { useTabBarMetrics } from '../../src/hooks/useTabBarMetrics';
import { useTheme } from '../../src/theme/theme';

export default function NotificationsScreen() {
  const { colors } = useTheme();
  const { contentTop } = useGlobalHeaderMetrics();
  const { screenBottomInset } = useTabBarMetrics();
  return (
    <View style={{ flex: 1, paddingTop: contentTop, paddingBottom: screenBottomInset, justifyContent: 'center' }}>
      <LinearGradient colors={[colors.canvasTop, colors.canvasBottom]} style={StyleSheet.absoluteFill} />
      <EmptyState icon={BellSimple} title="You're all caught up" message="Order updates, drops and offers will appear here once notifications are connected." />
    </View>
  );
}
