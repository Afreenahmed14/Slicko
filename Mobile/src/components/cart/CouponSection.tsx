import { CheckCircle, Tag, X } from 'phosphor-react-native';
import { useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { useRemote } from '../../hooks/useRemote';
import { cartActions } from '../../hooks/useCart';
import { getAvailableCoupons } from '../../services/coupon';
import { GUTTER } from '../../theme/spacing';
import { elevation, useTheme } from '../../theme/theme';
import type { AppliedCoupon } from '../../types/cart';
import { formatPrice } from '../../utils/format';
import { BottomSheet } from '../common/BottomSheet';
import { PressableScale } from '../common/PressableScale';
import { LoadError } from '../checkout/LoadError';

type Props = { applied: AppliedCoupon | null; currency: string; pending: boolean };

export function CouponSection({ applied, currency, pending }: Props) {
  const theme = useTheme();
  const { colors, typography } = theme;
  const [code, setCode] = useState('');
  const [feedback, setFeedback] = useState<{ ok: boolean; message: string } | null>(null);
  const [sheet, setSheet] = useState(false);

  const apply = async (value: string) => {
    const c = value.trim();
    if (!c) return setFeedback({ ok: false, message: 'Enter a coupon code.' });
    setFeedback(null);
    const r = await cartActions.applyCoupon(c);
    setFeedback(r);
    if (r.ok) {
      setCode('');
      setSheet(false);
    }
  };

  return (
    <View style={[styles.card, elevation(theme, 1), { backgroundColor: colors.card, borderColor: colors.border }]}>
      <View style={styles.titleRow}>
        <Tag size={20} weight="fill" color={colors.accent} />
        <Text style={[typography.heading, { color: colors.textPrimary }]}>Coupons & offers</Text>
      </View>

      {applied ? (
        <View style={[styles.applied, { backgroundColor: colors.surfaceMuted, borderColor: colors.highlight }]}>
          <CheckCircle size={22} weight="fill" color={colors.highlight} />
          <View style={{ flex: 1 }}>
            <Text style={{ color: colors.textPrimary, fontWeight: '800', fontSize: 14 }}>{applied.code} applied</Text>
            <Text style={{ color: colors.textSecondary, fontSize: 12.5 }}>You saved {formatPrice(applied.discount, currency)}{applied.description ? ` · ${applied.description}` : ''}</Text>
          </View>
          <Pressable onPress={() => cartActions.removeCoupon()} disabled={pending} hitSlop={8} accessibilityRole="button" accessibilityLabel={`Remove coupon ${applied.code}`}>
            {pending ? <ActivityIndicator color={colors.accent} /> : <X size={20} color={colors.textSecondary} />}
          </Pressable>
        </View>
      ) : (
        <>
          <View style={styles.inputRow}>
            <TextInput
              value={code}
              onChangeText={(t) => {
                setCode(t.toUpperCase().replace(/\s/g, ''));
                if (feedback) setFeedback(null);
              }}
              placeholder="Enter coupon code"
              placeholderTextColor={colors.textMuted}
              autoCapitalize="characters"
              autoCorrect={false}
              returnKeyType="done"
              onSubmitEditing={() => apply(code)}
              accessibilityLabel="Coupon code"
              style={[styles.input, { color: colors.textPrimary, backgroundColor: colors.surfaceMuted, borderColor: feedback && !feedback.ok ? colors.accent : colors.border }]}
            />
            <PressableScale onPress={pending ? undefined : () => apply(code)} accessibilityRole="button" accessibilityLabel="Apply coupon" accessibilityState={{ busy: pending, disabled: pending }} style={[styles.applyBtn, { backgroundColor: colors.accent, opacity: pending ? 0.6 : 1 }]}>
              {pending ? <ActivityIndicator color={colors.onAccent} /> : <Text style={{ color: colors.onAccent, fontWeight: '800', fontSize: 14 }}>Apply</Text>}
            </PressableScale>
          </View>
          <Pressable onPress={() => setSheet(true)} hitSlop={8} accessibilityRole="button" style={{ alignSelf: 'flex-start', marginTop: 10 }}>
            <Text style={{ color: colors.accent, fontWeight: '700', fontSize: 13.5 }}>View available coupons</Text>
          </Pressable>
        </>
      )}

      {feedback ? (
        <Text accessibilityLiveRegion="polite" style={[styles.feedback, { color: feedback.ok ? colors.highlight : colors.accent }]}>{feedback.message}</Text>
      ) : null}

      <BottomSheet visible={sheet} onClose={() => setSheet(false)} title="Available coupons">
        <CouponList pending={pending} onApply={apply} />
      </BottomSheet>
    </View>
  );
}

function CouponList({ pending, onApply }: { pending: boolean; onApply: (code: string) => void }) {
  const { colors } = useTheme();
  const state = useRemote(getAvailableCoupons);
  if (!state.data) {
    return state.status === 'loading' ? (
      <ActivityIndicator color={colors.accent} style={{ marginVertical: 28 }} />
    ) : (
      <LoadError error={state.error} onRetry={state.retry} what="coupons" />
    );
  }
  if (state.data.length === 0) return <Text style={{ color: colors.textSecondary, paddingVertical: 24, textAlign: 'center' }}>No coupons are available right now.</Text>;
  return (
    <View style={{ gap: 10 }}>
      {state.data.map((c) => {
        const blocked = !!c.ineligibleReason;
        return (
          <View key={c.code} style={[styles.coupon, { borderColor: colors.border, backgroundColor: colors.surfaceMuted, opacity: blocked ? 0.75 : 1 }]}>
            <View style={{ flex: 1 }}>
              <Text style={{ color: colors.textPrimary, fontWeight: '800', fontSize: 14 }}>{c.code} · {c.title}</Text>
              {c.description ? <Text style={{ color: colors.textSecondary, fontSize: 12.5, marginTop: 2 }}>{c.description}</Text> : null}
              {blocked ? <Text style={{ color: colors.accent, fontSize: 12.5, marginTop: 3, fontWeight: '600' }}>{c.ineligibleReason}</Text> : null}
            </View>
            <Pressable onPress={() => onApply(c.code)} disabled={blocked || pending} accessibilityRole="button" accessibilityLabel={`Apply ${c.code}`} style={[styles.couponBtn, { borderColor: colors.accent, opacity: blocked || pending ? 0.4 : 1 }]}>
              <Text style={{ color: colors.accent, fontWeight: '800', fontSize: 13 }}>Apply</Text>
            </Pressable>
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  card: { marginHorizontal: GUTTER, marginBottom: 18, borderRadius: 18, borderWidth: StyleSheet.hairlineWidth * 2, padding: 16 },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 12 },
  inputRow: { flexDirection: 'row', gap: 10 },
  input: { flex: 1, height: 46, borderRadius: 14, borderWidth: 1, paddingHorizontal: 14, fontSize: 15, letterSpacing: 1 },
  applyBtn: { height: 46, minWidth: 84, borderRadius: 23, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 18 },
  applied: { flexDirection: 'row', alignItems: 'center', gap: 10, padding: 12, borderRadius: 14, borderWidth: 1 },
  feedback: { marginTop: 10, fontSize: 13, fontWeight: '600' },
  coupon: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14, borderRadius: 14, borderWidth: 1 },
  couponBtn: { height: 36, paddingHorizontal: 16, borderRadius: 18, borderWidth: 1.5, alignItems: 'center', justifyContent: 'center' },
});
