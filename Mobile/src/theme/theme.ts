import { useColorScheme, ViewStyle, Platform } from 'react-native';

import { ColorTokens, darkColors, lightColors } from './colors';
import { radius, spacing } from './spacing';
import { typography } from './typography';

export type Theme = {
  colors: ColorTokens;
  isDark: boolean;
  spacing: typeof spacing;
  radius: typeof radius;
  typography: typeof typography;
};

const make = (c: ColorTokens): Theme => ({ colors: c, isDark: c.scheme === 'dark', spacing, radius, typography });
export const lightTheme = make(lightColors);
export const darkTheme = make(darkColors);

export function useTheme(): Theme {
  return useColorScheme() === 'dark' ? darkTheme : lightTheme;
}

/** Soft, consistent elevation. */
export function elevation(theme: Theme, level: 1 | 2 | 3 = 1): ViewStyle {
  const o = { 1: 0.06, 2: 0.12, 3: 0.2 }[level] * (theme.isDark ? 2 : 1);
  const r = { 1: 8, 2: 16, 3: 24 }[level];
  return Platform.select<ViewStyle>({
    ios: { shadowColor: theme.colors.shadow, shadowOpacity: o, shadowRadius: r, shadowOffset: { width: 0, height: level * 3 } },
    default: { elevation: level * 3, shadowColor: theme.colors.shadow },
  })!;
}
