import { Platform, TextStyle } from 'react-native';

/**
 * System fonts only (no extra dependencies). Editorial serif for headings,
 * system sans for UI. Swap in a custom serif later by changing `serif` here.
 */
const serif = Platform.select({ ios: 'Georgia', android: 'serif', default: 'Georgia, serif' });

export const typography = {
  display: { fontFamily: serif, fontSize: 30, lineHeight: 36, fontWeight: '700', letterSpacing: -0.4 } as TextStyle,
  title: { fontFamily: serif, fontSize: 22, lineHeight: 28, fontWeight: '700', letterSpacing: -0.2 } as TextStyle,
  heading: { fontSize: 17, lineHeight: 22, fontWeight: '700' } as TextStyle,
  body: { fontSize: 15, lineHeight: 21, fontWeight: '400' } as TextStyle,
  caption: { fontSize: 12, lineHeight: 16, fontWeight: '500' } as TextStyle,
  eyebrow: { fontSize: 11, lineHeight: 14, fontWeight: '700', letterSpacing: 1.6, textTransform: 'uppercase' } as TextStyle,
  tabLabel: { fontSize: 10.5, lineHeight: 13, fontWeight: '600', letterSpacing: 0.2 } as TextStyle,
};
