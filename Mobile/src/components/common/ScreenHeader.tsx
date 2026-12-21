import { router } from 'expo-router';
import { ArrowLeft } from 'phosphor-react-native';
import { StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useTheme } from '../../theme/theme';
import { IconButton } from './IconButton';

/** Top bar for secondary (stack) screens. */
export function ScreenHeader({ title }: { title: string }) {
  const { colors, typography } = useTheme();
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.row, { paddingTop: insets.top + 8, backgroundColor: colors.background }]}>
      <IconButton icon={ArrowLeft} label="Go back" onPress={() => (router.canGoBack() ? router.back() : router.replace('/home'))} />
      <Text accessibilityRole="header" style={[typography.title, { color: colors.textPrimary }]}>
        {title}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 14, paddingHorizontal: 20, paddingBottom: 10 },
});
