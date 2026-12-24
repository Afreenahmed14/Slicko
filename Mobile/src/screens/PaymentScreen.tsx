import { router } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { MapPin } from 'phosphor-react-native';

import { CheckoutSteps } from '../components/checkout/CheckoutSteps';
import { DevMockBanner } from '../components/checkout/DevMockBanner';
import { OfflineBanner } from '../components/checkout/InlineNotice';
import { LoadError } from '../components/checkout/LoadError';
import { STICKY_BAR_H, StickyBar } from '../components/checkout/StickyBar';
import { EmptyState } from '../components/common/EmptyState';
import { PrimaryButton } from '../components/common/PrimaryButton';
import { Skeleton } from '../components/common/Skeleton';
import { SubScreen } from '../components/common/SubScreen';
import { PaymentMethodList } from '../components/payment/PaymentMethodList';
import { PaymentStatusCard } from '../components/payment/PaymentStatusCard';
import { cartActions } from '../hooks/useCart';
import { checkoutActions, checkoutSession, useCheckout } from '../hooks/useCheckout';
import { usePayment } from '../hooks/usePayment';
import { ApiError } from '../services/apiClient';
import { isDevMock } from '../services/commerce/http';
import { getPaymentMethods } from '../services/payment';
import { GUTTER } from '../theme/spacing';
import { useTheme } from '../theme/theme';
import type { PaymentMethod } from '../types/checkout';
import { formatPrice } from '../utils/format';

export default function PaymentScreen() {
  const { colors, typography } = useTheme();
  const { bottom } = useSafeAreaInsets();
  const { session, status, summary, error, retry } = useCheckout({ loadSummary: true });
  const payment = usePayment();
  const [methods, setMethods] = useState<PaymentMethod[] | null>(null);
  const [methodsError, setMethodsError] = useState<ApiError | null>(null);

  const loadMethods = useCallback(async () => {
    if (!session.addressId || !summary) return;
    setMethodsError(null);
    try {
      const list = await getPaymentMethods(session.addressId, summary.codEligible);
      setMethods(list);
      // A previously chosen method that is no longer available must be cleared.
      const sel = checkoutSession.get().paymentMethod;
      if (sel && !list.some((m) => m.id === sel && m.available)) checkoutActions.clearPayment();
    } catch (e) {
      setMethodsError(e instanceof ApiError ? e : new ApiError('NETWORK', 'Failed'));
    }
  }, [session.addressId, summary]);
  useEffect(() => {
    loadMethods();
  }, [loadMethods]);

  if (!session.addressId) {
    return (
      <SubScreen title="Payment">
        <View style={{ flex: 1, justifyContent: 'center' }}>
          <EmptyState icon={MapPin} title="Choose a delivery address" message="Select an address before paying." actionLabel="Select address" onAction={() => router.replace('/checkout/address')} />
        </View>
      </SubScreen>
    );
  }

  const method = session.paymentMethod;
  const amount = summary?.pricing.payable ?? 0;
  const currency = summary?.currency ?? 'INR';
  const isCod = method === 'cod';

  const pay = async () => {
    if (!method) return;
    const orderId = await payment.pay(method, summary?.coupon?.code ?? null);
    if (orderId) {
      cartActions.load(); // the backend clears the bag on a successful order
      router.replace({ pathname: '/checkout/confirmation', params: { orderId } });
      checkoutActions.reset();
    }
  };

  const loading = status === 'idle' || status === 'loading' || (!methods && !methodsError && status === 'ready');
  return (
    <SubScreen title="Payment">
      <CheckoutSteps current={2} />
      <ScrollView contentContainerStyle={{ paddingBottom: bottom + STICKY_BAR_H + 32 }} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
        <DevMockBanner note="Payments are not connected: paying will show an error, and no order is placed." />
        <OfflineBanner />
        {status === 'error' && !summary ? (
          <LoadError error={error} onRetry={retry} what="payment options" />
        ) : methodsError ? (
          <LoadError error={methodsError} onRetry={loadMethods} what="payment methods" />
        ) : loading ? (
          <View style={{ paddingHorizontal: GUTTER, gap: 10 }}>
            {[0, 1, 2, 3].map((i) => <Skeleton key={i} style={{ height: 72, borderRadius: 18 }} />)}
          </View>
        ) : (
          <>
            <Text accessibilityRole="header" style={[typography.heading, { color: colors.textPrimary, paddingHorizontal: GUTTER, marginBottom: 12 }]}>Choose a payment method</Text>
            <View style={{ paddingHorizontal: GUTTER }}>
              <PaymentMethodList methods={methods ?? []} selected={method} disabled={payment.busy} onSelect={checkoutActions.selectPayment} />
            </View>
            <PaymentStatusCard phase={payment.phase} error={payment.error} method={method} amount={amount} currency={currency} onRetry={pay} />
            {isDevMock() ? (
              <View style={{ paddingHorizontal: GUTTER, marginTop: 16 }}>
                <PrimaryButton label="Preview confirmation screen (dev only)" variant="outline" onPress={() => router.push({ pathname: '/checkout/confirmation', params: { preview: '1' } })} />
              </View>
            ) : null}
          </>
        )}
      </ScrollView>

      <StickyBar>
        <View style={{ flex: 1 }}>
          <Text style={{ color: colors.textMuted, fontSize: 11.5, fontWeight: '600' }}>Final amount</Text>
          <Text style={{ color: colors.textPrimary, fontSize: 20, fontWeight: '800' }}>{summary ? formatPrice(amount, currency) : '—'}</Text>
        </View>
        <PrimaryButton
          label={isCod ? 'Place Order' : summary ? `Pay ${formatPrice(amount, currency)}` : 'Pay'}
          disabled={!method || !summary || payment.phase === 'success'}
          loading={payment.busy}
          onPress={pay}
          style={{ flexShrink: 0, minWidth: 150 }}
        />
      </StickyBar>
    </SubScreen>
  );
}
