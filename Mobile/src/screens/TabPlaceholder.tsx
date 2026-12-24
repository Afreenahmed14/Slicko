import type { Icon } from 'phosphor-react-native';
import { StyleSheet, View } from 'react-native';

import { EmptyState } from '../components/common/EmptyState';
import { useGlobalHeaderMetrics } from '../components/header/GlobalHeader';
import { useTabBarMetrics } from '../hooks/useTabBarMetrics';
import { useTheme } from '../theme/theme';

type Props = { icon: Icon; title: string; message: string };

/** Honest empty screen for tabs that are built in later stages. */
export function TabPlaceholder({ icon, title, message }: Props) {
  const { colors } = useTheme();
  const { contentTop } = useGlobalHeaderMetrics();
  const { screenBottomInset } = useTabBarMetrics();
  return (
    <View style={[styles.root, { backgroundColor: colors.background, paddingTop: contentTop, paddingBottom: screenBottomInset }]}>
      <EmptyState icon={icon} title={title} message={message} />
    </View>
  );
}

const styles = StyleSheet.create({ root: { flex: 1, justifyContent: 'center' } });
