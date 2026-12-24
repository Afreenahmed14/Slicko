import { useTheme } from '../../theme/theme';

/** Flat colour tokens for the Profile pages. It only reads the app theme (theme/colors.ts), so light and dark follow Home and Cart. */
export function usePalette() {
  const { colors, isDark } = useTheme();
  return {
    isDark,
    background: colors.background,
    backgroundSecondary: colors.surfaceMuted,
    card: colors.surface,
    textPrimary: colors.textPrimary,
    textSecondary: colors.textSecondary,
    textMuted: colors.textMuted,
    border: colors.border,
    accent: colors.accent,
    iconTint: colors.surfaceMuted,
    onAccent: colors.onAccent,
  };
}
