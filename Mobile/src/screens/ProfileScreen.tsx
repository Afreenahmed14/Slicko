import { LinearGradient } from 'expo-linear-gradient';
import { SignOut } from 'phosphor-react-native';
import { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { ConfirmSheet } from '../components/common/ConfirmSheet';
import { PressableScale } from '../components/common/PressableScale';
import { useGlobalHeaderMetrics } from '../components/header/GlobalHeader';
import { FollowUs } from '../components/profile/FollowUs';
import { LoginPrompt } from '../components/profile/LoginPrompt';
import { MenuSection } from '../components/profile/MenuSection';
import { ProfileHeaderCard } from '../components/profile/ProfileHeaderCard';
import { QuickTiles } from '../components/profile/QuickTiles';
import { PROFILE_MENU } from '../constants/profileMenu';
import { useTabBarMetrics } from '../hooks/useTabBarMetrics';
import { useAuth } from '../store/auth';
import { logout } from '../services/auth';
import { GUTTER } from '../theme/spacing';
import { useTheme } from '../theme/theme';

/**
 * Profile tab. Signed in: photo / name / number + Edit, four boxes, then the menu sections, Follow us and Logout.
 * Signed out: "Please Login / Signup" plus the sections that don't need an account (FAQs & Terms).
 */
export default function ProfileScreen() {
  const { colors, typography } = useTheme();
  const { contentTop } = useGlobalHeaderMetrics();
  const { screenBottomInset } = useTabBarMetrics();
  const { user, isLoggedIn, hydrated } = useAuth();
  const [confirm, setConfirm] = useState(false);
  const groups = PROFILE_MENU.filter((g) => isLoggedIn || !g.authOnly);

  return (
    <View style={styles.root}>
      <LinearGradient colors={[colors.canvasTop, colors.canvasBottom]} style={StyleSheet.absoluteFill} />
      <ScrollView contentContainerStyle={{ paddingTop: contentTop, paddingBottom: screenBottomInset }} showsVerticalScrollIndicator={false}>
        <Text accessibilityRole="header" style={[typography.display, styles.title, { color: colors.textPrimary }]}>Profile</Text>

        {!hydrated ? null : isLoggedIn && user ? (
          <>
            <ProfileHeaderCard user={user} />
            <QuickTiles />
          </>
        ) : (
          <LoginPrompt />
        )}

        {hydrated ? groups.map((g) => <MenuSection key={g.id} group={g} />) : null}
        {hydrated ? <FollowUs /> : null}

        {hydrated && isLoggedIn ? (
          <View style={styles.logoutWrap}>
            <PressableScale onPress={() => setConfirm(true)} accessibilityRole="button" accessibilityLabel="Log out" style={[styles.logout, { borderColor: colors.accent }]}>
              <SignOut size={20} weight="bold" color={colors.accent} />
              <Text style={[typography.heading, { color: colors.accent, fontSize: 15 }]}>Logout</Text>
            </PressableScale>
          </View>
        ) : null}
      </ScrollView>

      <ConfirmSheet visible={confirm} title="Log out?" message="You can log back in any time." confirmLabel="Log out" onCancel={() => setConfirm(false)} onConfirm={async () => { setConfirm(false); await logout(); }} />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  title: { paddingHorizontal: GUTTER, paddingBottom: 14 },
  logoutWrap: { paddingHorizontal: GUTTER, marginTop: 26 },
  logout: { height: 50, borderRadius: 25, borderWidth: 1.5, flexDirection: 'row', gap: 8, alignItems: 'center', justifyContent: 'center' },
});
