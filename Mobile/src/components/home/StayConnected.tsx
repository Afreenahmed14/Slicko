import { DeviceMobile, InstagramLogo, FacebookLogo, YoutubeLogo, PinterestLogo, Users } from 'phosphor-react-native';
import { Linking, StyleSheet, Text, useWindowDimensions, View } from 'react-native';

import { APP_LINKS, SOCIAL_LINKS } from '../../config/links';
import { useRemote } from '../../hooks/useRemote';
import { getInspiration } from '../../services/home';
import { GUTTER } from '../../theme/spacing';
import { elevation, useTheme } from '../../theme/theme';
import { PressableScale } from '../common/PressableScale';
import { ArtImage } from './ArtImage';
import { SectionHeader } from './SectionHeader';

const ICON = { instagram: InstagramLogo, facebook: FacebookLogo, youtube: YoutubeLogo, pinterest: PinterestLogo } as const;
const open = (url: string) => Linking.openURL(url).catch(() => {});

export function StayConnected() {
  const theme = useTheme();
  const { colors } = theme;
  const gallery = useRemote(getInspiration).data?.slice(0, 3) ?? [];
  const { width } = useWindowDimensions();
  const tile = Math.floor((width - GUTTER * 2 - 16) / 3);
  const igUrl = SOCIAL_LINKS.find((l) => l.id === 'instagram')?.url;

  if (!gallery.length && !SOCIAL_LINKS.length && !APP_LINKS.length) return null;
  return (
    <View>
      <SectionHeader title="Stay Connected" icon={Users} />
      {gallery.length ? (
        <View style={styles.gallery}>
          {gallery.map((g) => (
            <PressableScale key={g.id} onPress={() => igUrl && open(igUrl)} accessibilityRole="button" accessibilityLabel={g.title} style={{ width: tile, height: tile, borderRadius: 16, overflow: 'hidden' }}>
              <ArtImage image={g} style={StyleSheet.absoluteFill} iconSize={22} />
            </PressableScale>
          ))}
        </View>
      ) : null}
      {SOCIAL_LINKS.length ? (
        <View style={styles.social}>
          {SOCIAL_LINKS.map((l) => {
            const I = ICON[l.id as keyof typeof ICON] ?? Users;
            return (
              <PressableScale key={l.id} onPress={() => open(l.url)} accessibilityRole="link" accessibilityLabel={`Follow SLICKO on ${l.label}`} style={[styles.follow, { backgroundColor: colors.accent }]}>
                <I size={18} weight="bold" color="#fff" />
                <Text style={{ color: '#fff', fontWeight: '700', fontSize: 13 }}>Follow</Text>
              </PressableScale>
            );
          })}
        </View>
      ) : null}
      {APP_LINKS.length ? (
        <View style={[styles.app, elevation(theme, 1), { backgroundColor: colors.card, borderColor: colors.border }]}>
          <DeviceMobile size={34} weight="duotone" color={colors.accent} />
          <View style={{ flex: 1 }}>
            <Text style={{ color: colors.textPrimary, fontWeight: '800', fontSize: 15 }}>Get the SLICKO app</Text>
            <Text style={{ color: colors.textSecondary, fontSize: 12.5 }}>Early access to drops and member offers.</Text>
          </View>
          <View style={{ gap: 6 }}>
            {APP_LINKS.map((l) => (
              <PressableScale key={l.id} onPress={() => open(l.url)} accessibilityRole="link" style={[styles.store, { borderColor: colors.accent }]}><Text style={{ color: colors.accent, fontWeight: '700', fontSize: 12 }}>{l.label}</Text></PressableScale>
            ))}
          </View>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  gallery: { flexDirection: 'row', gap: 8, paddingHorizontal: GUTTER },
  social: { flexDirection: 'row', gap: 8, paddingHorizontal: GUTTER, marginTop: 12, flexWrap: 'wrap' },
  follow: { flexDirection: 'row', alignItems: 'center', gap: 6, height: 38, paddingHorizontal: 14, borderRadius: 19 },
  app: { flexDirection: 'row', alignItems: 'center', gap: 12, marginHorizontal: GUTTER, marginTop: 14, padding: 14, borderRadius: 22, borderWidth: StyleSheet.hairlineWidth * 2 },
  store: { height: 30, paddingHorizontal: 12, borderRadius: 15, borderWidth: 1.5, alignItems: 'center', justifyContent: 'center' },
});
