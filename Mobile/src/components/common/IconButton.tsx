import type { Icon } from 'phosphor-react-native';
import { StyleSheet } from 'react-native';

import { useTheme } from '../../theme/theme';
import { PressableScale } from './PressableScale';

type Props = {
  icon: Icon;
  label: string;
  onPress: () => void;
  size?: number;
  filled?: boolean;
  radius?: number;
};

export function IconButton({ icon: IconCmp, label, onPress, size = 42, filled = false, radius }: Props) {
  const { colors } = useTheme();
  return (
    <PressableScale
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      hitSlop={6}
      style={[
        styles.base,
        { width: size, height: size, borderRadius: radius ?? size / 2 },
        filled
          ? { backgroundColor: colors.accent }
          : { backgroundColor: colors.surface, borderColor: colors.border, borderWidth: StyleSheet.hairlineWidth * 2 },
      ]}
    >
      <IconCmp size={size * 0.52} weight="regular" color={filled ? colors.onAccent : colors.textPrimary} />
    </PressableScale>
  );
}

const styles = StyleSheet.create({ base: { alignItems: 'center', justifyContent: 'center' } });
