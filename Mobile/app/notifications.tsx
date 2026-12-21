import { BellSimple } from 'phosphor-react-native';
import { View } from 'react-native';

import { EmptyState } from '../src/components/common/EmptyState';
import { ScreenHeader } from '../src/components/common/ScreenHeader';
import { useTheme } from '../src/theme/theme';

export default function NotificationsScreen() {
  const { colors } = useTheme();
  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <ScreenHeader title="Notifications" />
      <View style={{ flex: 1, justifyContent: 'center' }}>
        <EmptyState icon={BellSimple} title="You're all caught up" message="Order updates, drops and offers will appear here once notifications are connected." />
      </View>
    </View>
  );
}
