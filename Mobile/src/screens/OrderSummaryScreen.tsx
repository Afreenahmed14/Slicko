import { router } from 'expo-router';
import { MapPin, Note, Tag } from 'phosphor-react-native';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AddressCard } from '../components/address/AddressCard';
import { CheckoutSteps } from '../components/checkout/CheckoutSteps';
import { DevMockBanner } from '../components/checkout/DevMockBanner';
import { InlineNotice, OfflineBanner } from '../components/checkout/InlineNotice';
import { LoadError } from '../components/checkout/LoadError';
import { OrderItemsList } from '../components/checkout/OrderItemsList';
import { PriceBreakdownCard } from '../components/checkout/PriceBreakdownCard';
import { STICKY_BAR_H, StickyBar } from '../components/checkout/StickyBar';
import { EmptyState } from '../components/common/EmptyState';
import { PrimaryButton } from '../components/common/PrimaryButton';
import { Skeleton } from '../components/common/Skeleton';
import { SubScreen } from '../components/common/SubScreen';
import { useCheckout } from '../hooks/useCheckout';
import { errorMessage } from '../services/commerce/http';
import { validateCheckout } from '../services/checkout';
import { GUTTER } from '../theme/spacing';
import { elevation, useTheme } from '../theme/theme';
import { formatPrice } from '../utils/format';

const PRESET_LABEL = { call_before: 'Call before delivery', leave_at_door: 'Leave at door', security_reception: 'Deliver to security / reception' } as const;

function SectionTitle({ title, action, onAction }: { title: string; action?: string; onAction?: () => void }) {
  const { colors, typography } = useTheme();
  return (
    <View style={styles.sectionHead}>
      <Text accessibilityRole="header" style={[typography.heading, { color: colors.textPrimary }]}>{title}</Text>
      {action ? (
        <Pressable onPress={onAction} hitSlop={10} accessibilityRole="button">
          <Text style={{ color: colors.accent, fontWeight: '800', fontSize: 14 }}>{action}</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

export default function OrderSummaryScreen() {
  const theme = useTheme();
  const { colors } = theme;
  const { bottom } = useSafeAreaInsets();
  const { session, instructions, status, summary, error, retry } = useCheckout({ loadSummary: true });
  const [checking, setChecking] = useState(false);
  const [issues, setIssues] = useState<string[]>([]);
  const [checkError, setCheckError] = useState<string | null>(null);

  const changeAddress = () => (router.canGoBack() ? router.back() : router.replace('/checkout/address'));
  const backToCart = () => router.navigate('/cart');

  const next = async () => {
    if (checking || !session.addressId) return;
    setChecking(true);
    setIssues([]);
    setCheckError(null);
    try {
      const v = await validateCheckout({ addressId: session.addressId, deliveryInstructions: instructions });
      if (!v.valid) setIssues(v.issues.length ? v.issues.map((i) => i.message) : ['Something in your bag needs attention.']);
      else router.push('/checkout/payment');
    } catch (e) {
      setCheckError(errorMessage(e));
    } finally {
      setChecking(false);
    }
  };

  if (!session.addressId) {
    return (
      <SubScreen title="Order summary">
        <View style={{ flex: 1, justifyContent: 'center' }}>
          <EmptyState icon={MapPin} title="Choose a delivery address" message="Pick where we should deliver before reviewing your order." actionLabel="Select address" onAction={() => router.replace('/checkout/address')} />
        </View>
      </SubScreen>
    );
  }

  const loading = status === 'idle' || status === 'loading';
  return (
    <SubScreen title="Order summary">
      <CheckoutSteps current={1} />
      <ScrollView contentContainerStyle={{ paddingBottom: bottom + STICKY_BAR_H + 32 }} showsVerticalScrollIndicator={false}>
        <DevMockBanner />
        <OfflineBanner />
        {status === 'error' && !summary ? (
          <LoadError error={error} onRetry={retry} what="your order summary" />
        ) : loading && !summary ? (
          <View style={{ paddingHorizontal: GUTTER, gap: 12 }}>
            <Skeleton style={{ height: 110, borderRadius: 18 }} />
            <Skeleton style={{ height: 190, borderRadius: 18 }} />
            <Skeleton style={{ height: 160, borderRadius: 18 }} />
          </View>
        ) : summary ? (
          <>
            <InlineNotice message={checkError} onDismiss={() => setCheckError(null)} />
            {issues.map((m) => <InlineNotice key={m} message={m} />)}

            <SectionTitle title="Delivering to" action="Change" onAction={changeAddress} />
            <View style={{ paddingHorizontal: GUTTER }}>
              <AddressCard address={summary.address} />
            </View>
            {instructions ? (
              <View style={[styles.note, elevation(theme, 1), { backgroundColor: colors.card, borderColor: colors.border }]}>
                <Note size={18} weight="duotone" color={colors.accent} />
                <Text style={{ flex: 1, color: colors.textSecondary, fontSize: 13, lineHeight: 18 }}>
                  {[...instructions.presets.map((p) => PRESET_LABEL[p]), instructions.custom].filter(Boolean).join(' · ')}
                </Text>
              </View>
            ) : null}

            <View style={{ height: 22 }} />
            <SectionTitle title="Your items" action="Edit bag" onAction={backToCart} />
            <OrderItemsList sellers={summary.sellers} currency={summary.currency} />

            {summary.coupon ? (
              <View style={[styles.note, elevation(theme, 1), { backgroundColor: colors.card, borderColor: colors.highlight, marginTop: 14 }]}>
                <Tag size={18} weight="fill" color={colors.highlight} />
                <Text style={{ flex: 1, color: colors.textPrimary, fontWeight: '700', fontSize: 13.5 }}>{summary.coupon.code} applied</Text>
                <Text style={{ color: colors.highlight, fontWeight: '800', fontSize: 13.5 }}>− {formatPrice(summary.coupon.discount, summary.currency)}</Text>
              </View>
            ) : null}

            <View style={{ height: 22 }} />
            <PriceBreakdownCard pricing={summary.pricing} currency={summary.currency} />
          </>
        ) : null}
      </ScrollView>

      {summary ? (
        <StickyBar>
          <View style={{ flex: 1 }}>
            <Text style={{ color: colors.textMuted, fontSize: 11.5, fontWeight: '600' }}>Total payable</Text>
            <Text style={{ color: colors.textPrimary, fontSize: 20, fontWeight: '800' }}>{formatPrice(summary.pricing.payable, summary.currency)}</Text>
          </View>
          <PrimaryButton label="Continue to Payment" onPress={next} loading={checking} style={{ flexShrink: 0 }} />
        </StickyBar>
      ) : (
        <StickyBar>
          <PrimaryButton label="Back to bag" variant="outline" onPress={backToCart} style={{ flex: 1 }} />
        </StickyBar>
      )}
    </SubScreen>
  );
}

const styles = StyleSheet.create({
  sectionHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: GUTTER, marginBottom: 10 },
  note: { flexDirection: 'row', alignItems: 'center', gap: 10, marginHorizontal: GUTTER, marginTop: 10, padding: 12, borderRadius: 14, borderWidth: StyleSheet.hairlineWidth * 2 },
});
