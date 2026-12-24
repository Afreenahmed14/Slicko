import { LinearGradient } from 'expo-linear-gradient';
import { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { useTheme } from '../../theme/theme';
import { ScreenHeader } from './ScreenHeader';

/** Standard container for pushed (non-tab) screens: tinted canvas + back header. */
export function SubScreen({ title, children }: { title: string; children: ReactNode }) {
  const { colors } = useTheme();
  return (
    <View style={styles.root}>
      <LinearGradient colors={[colors.canvasTop, colors.canvasBottom]} style={StyleSheet.absoluteFill} />
      <ScreenHeader title={title} />
      {children}
    </View>
  );
}
const styles = StyleSheet.create({ root: { flex: 1 } });
