import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { CheckCircle, Clock, WarningCircle } from 'phosphor-react-native';
import { useState } from 'react';
import { ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BottomSheet } from '../components/common/BottomSheet';
import { PrimaryButton } from '../components/common/PrimaryButton';
import { SubScreen } from '../components/common/SubScreen';
import { PayLaterHero } from '../components/paylater/PayLaterHero';
import { PAYLATER_CONSENT, PAYLATER_PERKS, PAYLATER_STEPS } from '../constants/payLater';
import { useRemote } from '../hooks/useRemote';
import { ApiError } from '../services/apiClient';
import { activatePayLater, getPayLater } from '../services/payLater';
import { useAuth } from '../store/auth';
import { brand } from '../theme/colors';
import { GUTTER } from '../theme/spacing';
import { lavender } from '../components/profile/tokens';
import { useTheme } from '../theme/theme';
import type { PayLaterAccount } from '../types/payLater';
import { formatPrice } from '../utils/format';

type Notice = null | { title: string; message: string };

/** Account card once the backend says PayLater is under review, active or declined. */
function AccountCard({ a }: { a: PayLaterAccount }) {
  const { colors, typography } = useTheme();
  const active = a.status === 'active';
  const Icon = active ? CheckCircle : a.status === 'pending' ? Clock : WarningCircle;
  const tone = active ? brand.blue : a.status === 'pending' ? brand.orange : brand.pink;
  const title = active ? 'PayLater is active' : a.status === 'pending' ? 'Your PayLater is under review' : "We couldn't activate PayLater";
  const note = active ? 'Choose PayLater at checkout.' : a.status === 'pending' ? 'We will let you know as soon as it is ready.' : 'You can try again later.';
  const left = active && a.limit != null ? Math.max(0, a.limit - (a.used ?? 0)) : null;
  return (
    <View style={[styles.account, { backgroundColor: colors.surface, borderColor: tone + '55' }]} accessible accessibilityLabel={`${title}. ${note}`}>
      <View style={styles.accountHead}>
        <Icon size={26} weight="fill" color={tone} />
        <View style={{ flex: 1 }}>
          <Text style={[typography.heading, { color: colors.textPrimary }]}>{title}</Text>
          <Text style={{ color: colors.textSecondary, fontSize: 13, marginTop: 2 }}>{note}</Text>
        </View>
      </View>
      {left != null ? (
        <View style={[styles.limit, { backgroundColor: colors.surfaceMuted }]}>
          <View>
            <Text style={{ color: colors.textSecondary, fontSize: 12 }}>Available limit</Text>
            <Text style={{ color: colors.textPrimary, fontSize: 22, fontWeight: '800' }}>{formatPrice(left, a.currency)}</Text>
          </View>
          {a.dueAmount ? (
            <View style={{ alignItems: 'flex-end' }}>
              <Text style={{ color: colors.textSecondary, fontSize: 12 }}>Bill due{a.dueDate ? ` ${new Date(a.dueDate).toLocaleDateString(undefined, { day: 'numeric', month: 'short' })}` : ''}</Text>
              <Text style={{ color: colors.textPrimary, fontSize: 18, fontWeight: '800' }}>{formatPrice(a.dueAmount, a.currency)}</Text>
            </View>
          ) : null}
        </View>
      ) : null}
    </View>
  );
}

/**
 * SLICKO PayLater (buy now, pay later): a banner, a 3D "How it works" slideshow, three steps and an Activate button.
 * Real status only (GET /paylater); activation goes to the backend and its lending partner. Without a backend the
 * button says PayLater isn't available yet, and nothing is collected.
 */
export default function PayLaterScreen() {
  const { colors, isDark, typography } = useTheme();
  const { isLoggedIn } = useAuth();
  const { bottom } = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const status = useRemote(getPayLater);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<Notice>(null);
  const account = status.data;
  const needsActivation = !account || account.status === 'not_activated' || account.status === 'rejected';

  const activate = async () => {
    if (!isLoggedIn) return router.push('/login'); // PayLater belongs to an account
    setBusy(true);
    try {
      await activatePayLater();
      status.retry();
      setNotice({ title: 'Request received', message: 'We are setting up your PayLater. It is usually quick, and we will let you know when it is ready.' });
    } catch (e) {
      const off = e instanceof ApiError && e.code === 'NOT_CONFIGURED';
      setNotice(off
        ? { title: "PayLater isn't available yet", message: 'This feature is not connected yet. It will work here as soon as it is switched on.' }
        : { title: "Couldn't activate", message: 'Something went wrong. Check your connection and try again.' });
    } finally {
      setBusy(false);
    }
  };

  const cardW = Math.min(width - GUTTER * 2, 420);
  return (
    <SubScreen title="SLICKO PayLater">
      <ScrollView contentContainerStyle={{ paddingTop: 8, paddingBottom: 28, gap: 22 }} showsVerticalScrollIndicator={false}>
        <PayLaterHero width={cardW} />
        {account && account.status !== 'not_activated' ? <AccountCard a={account} /> : null}

        <View style={styles.perks}>
          {PAYLATER_PERKS.map((t) => (
            <View key={t} style={[styles.perk, { backgroundColor: isDark ? colors.surfaceMuted : lavender, borderColor: isDark ? colors.border : 'transparent' }]}>
              <CheckCircle size={13} weight="fill" color={isDark ? brand.yellow : brand.purple} />
              <Text style={{ color: colors.textPrimary, fontSize: 11.5, fontWeight: '700' }} numberOfLines={1}>{t}</Text>
            </View>
          ))}
        </View>

        <View style={{ paddingHorizontal: GUTTER }}>
          <Text accessibilityRole="header" style={[typography.title, { color: colors.textPrimary }]}>How it works</Text>
          <View style={{ marginTop: 16 }}>
            {PAYLATER_STEPS.map((st, i) => {
              const last = i === PAYLATER_STEPS.length - 1;
              return (
                <View key={st.title} style={styles.stepRow} accessible accessibilityLabel={`Step ${i + 1}. ${st.title}. ${st.text}`}>
                  <View style={styles.rail}>
                    <LinearGradient colors={[brand.orange, brand.yellow]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.num}>
                      <Text style={{ color: '#FFFFFF', fontWeight: '800', fontSize: 14 }}>{i + 1}</Text>
                    </LinearGradient>
                    {last ? null : <View style={[styles.line, { backgroundColor: colors.border }]} />}
                  </View>
                  <View style={{ flex: 1, paddingBottom: last ? 0 : 20 }}>
                    <Text style={[typography.heading, { color: colors.textPrimary, fontSize: 16 }]}>{st.title}</Text>
                    <Text style={{ color: colors.textSecondary, fontSize: 13.5, lineHeight: 19, marginTop: 3 }}>{st.text}</Text>
                  </View>
                </View>
              );
            })}
          </View>
        </View>
        {needsActivation ? (
          <Text style={{ color: colors.textSecondary, fontSize: 11.5, lineHeight: 16, paddingHorizontal: GUTTER }}>{PAYLATER_CONSENT}</Text>
        ) : null}
      </ScrollView>

      {needsActivation ? (
        <View style={[styles.footer, { backgroundColor: colors.surface, borderTopColor: colors.border, paddingBottom: bottom + 14 }]}>
          <Text style={{ color: colors.textSecondary, fontSize: 12, textAlign: 'center' }}>
            By activating, you accept the PayLater{' '}
            <Text onPress={() => router.push('/profile/policies-licenses')} accessibilityRole="link" style={{ color: colors.accent, fontWeight: '700' }}>Terms</Text>
          </Text>
          <PrimaryButton label="Activate PayLater" onPress={activate} loading={busy} style={{ marginTop: 10 }} />
        </View>
      ) : null}

      <BottomSheet visible={!!notice} onClose={() => setNotice(null)} title={notice?.title}>
        <Text style={[typography.body, { color: colors.textSecondary }]}>{notice?.message}</Text>
        <PrimaryButton label="Got it" onPress={() => setNotice(null)} style={{ marginTop: 20 }} />
      </BottomSheet>
    </SubScreen>
  );
}

const styles = StyleSheet.create({
  account: { marginHorizontal: GUTTER, borderRadius: 22, borderWidth: 1.5, padding: 16, gap: 14 },
  accountHead: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  limit: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', borderRadius: 16, padding: 14 },
  perks: { flexDirection: 'row', gap: 6, paddingHorizontal: GUTTER },
  perk: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 4, paddingHorizontal: 6, paddingVertical: 7, borderRadius: 999, borderWidth: 1 },
  stepRow: { flexDirection: 'row', gap: 14 },
  rail: { alignItems: 'center', width: 34 },
  num: { width: 34, height: 34, borderRadius: 17, alignItems: 'center', justifyContent: 'center' },
  line: { flex: 1, width: 2, marginVertical: 4, borderRadius: 1 },
  footer: { paddingHorizontal: GUTTER, paddingTop: 12, borderTopWidth: StyleSheet.hairlineWidth * 2 },
});
