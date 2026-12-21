import { LinearGradient } from 'expo-linear-gradient';
import { router, useFocusEffect } from 'expo-router';
import { useCallback, useMemo, useState } from 'react';
import { RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import Animated, { useAnimatedStyle } from 'react-native-reanimated';

import { CartHeader } from '../components/cart/CartHeader';
import { CartHoloAnimation } from '../components/cart/CartHoloAnimation';
import { CouponSection } from '../components/cart/CouponSection';
import { EmptyCart } from '../components/cart/EmptyCart';
import { SavedForLater } from '../components/cart/SavedForLater';
import { SellerSection } from '../components/cart/SellerSection';
import { DevMockBanner } from '../components/checkout/DevMockBanner';
import { InlineNotice, OfflineBanner } from '../components/checkout/InlineNotice';
import { LoadError } from '../components/checkout/LoadError';
import { PriceBreakdownCard } from '../components/checkout/PriceBreakdownCard';
import { STICKY_BAR_H, StickyBar } from '../components/checkout/StickyBar';
import { PrimaryButton } from '../components/common/PrimaryButton';
import { Skeleton } from '../components/common/Skeleton';
import { CartReveal } from '../components/cart/CartReveal';
import { cartActions, useCart } from '../hooks/useCart';
import { RevealContext } from '../hooks/useExploreEntrance';
import { useCartEntrance } from '../hooks/useCartEntrance';
import { useTabBarMetrics } from '../hooks/useTabBarMetrics';
import { GUTTER } from '../theme/spacing';
import { useTheme } from '../theme/theme';
import { formatPrice } from '../utils/format';
import { resolvePricing } from '../utils/pricing';

export default function CartScreen() {
  const { colors } = useTheme();
  const { screenBottomInset, sceneInset } = useTabBarMetrics();
  const cart = useCart(false);
  const [refreshing, setRefreshing] = useState(false);

  // Only refetch when there's no cart yet or it's stale; mutations already return the fresh cart, so re-entering
  // never reloads (or re-flashes) a cart that is already current.
  useFocusEffect(
    useCallback(() => {
      if (cartActions.isStale()) cartActions.load();
    }, []),
  );

  const onRefresh = async () => {
    setRefreshing(true);
    await cartActions.load();
    setRefreshing(false);
  };

  const data = cart.cart;
  const isEmpty = !!data && (!Array.isArray(data.sellers) || data.sellers.length === 0);
  const resolved = data && !isEmpty ? resolvePricing(data) : null;
  const items = data?.sellers.flatMap((s) => s.items) ?? [];
  const totalCards = items.length + (data?.sellers.length ?? 0);
  const hasUnavailable = items.some((i) => i.inStock === false);
  const anyPending = Object.keys(cart.pending).length > 0;
  const showBar = !!data && !isEmpty && !!resolved;

  // Entry animation inputs: the customer's real cart lines only. `info` changes with every cart
  // update, but the hook ONLY starts the animation on navigation focus, so updates never replay it.
  const ready = !!data || cart.status === 'error';
  const flatItems = useMemo(() => data?.sellers.flatMap((g) => g.items) ?? [], [data]);
  const entranceInfo = useMemo(() => ({ ready, items: flatItems }), [ready, flatItems]);
  const { reveal, t, dismiss, holoItems, running } = useCartEntrance(entranceInfo);
  const barStyle = useAnimatedStyle(() => ({ opacity: Math.min(1, reveal.value * 1.6) }));

  return (
    <RevealContext.Provider value={reveal}>
      <View style={styles.root}>
        <LinearGradient colors={[colors.canvasTop, colors.canvasBottom]} style={StyleSheet.absoluteFill} />
        <ScrollView
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={{ paddingBottom: screenBottomInset + (showBar ? STICKY_BAR_H + 8 : 0) }}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[colors.accent]} tintColor={colors.accent} />}
        >
          <View>
            <CartHeader itemCount={data?.itemCount ?? 0} />
            <DevMockBanner />
            <OfflineBanner />
            <InlineNotice message={cart.actionError} onDismiss={cart.dismissError} />
          </View>

          {!data && cart.status === 'error' ? (
            <LoadError error={cart.error} onRetry={cart.retry} what="your bag" />
          ) : !data ? (
            <View style={{ paddingHorizontal: GUTTER, gap: 14 }}>
              <Skeleton style={{ height: 170, borderRadius: 18 }} />
              <Skeleton style={{ height: 170, borderRadius: 18 }} />
              <Skeleton style={{ height: 120, borderRadius: 18 }} />
            </View>
          ) : (
            <>
              {isEmpty ? (
                <CartReveal index={0}>
                  <EmptyCart />
                </CartReveal>
              ) : (
                <>
                  <View>
                    {data.sellers.map((g, i) => (
                      <SellerSection
                        key={g.sellerId}
                        group={g}
                        currency={data.currency}
                        isPending={cart.isPending}
                        onQuantity={cart.setQuantity}
                        onRemove={cart.remove}
                        onSaveForLater={cart.saveForLater}
                        revealBase={data.sellers.slice(0, i).reduce((n, s) => n + s.items.length + 1, 0)}
                      />
                    ))}
                  </View>
                  <CartReveal index={totalCards + 1}>
                    <CouponSection applied={data.coupon} currency={data.currency} pending={cart.isPending('coupon')} />
                  </CartReveal>
                  <CartReveal index={totalCards + 2}>
                    <PriceBreakdownCard pricing={resolved!.pricing} currency={data.currency} isEstimate={resolved!.isEstimate} />
                  </CartReveal>
                </>
              )}
              {data.savedForLater.length > 0 ? (
                <View style={{ marginTop: isEmpty ? 24 : 18 }}>
                  <CartReveal index={totalCards + 3}>
                    <SavedForLater items={data.savedForLater} currency={data.currency} isPending={cart.isPending} onMove={cart.moveToCart} onRemove={cart.remove} />
                  </CartReveal>
                </View>
              ) : null}
            </>
          )}
        </ScrollView>

        {showBar ? (
          <Animated.View pointerEvents="box-none" style={[StyleSheet.absoluteFill, barStyle]}>
          <StickyBar bottom={sceneInset}>
            <View style={{ flex: 1 }}>
              <Text style={{ color: colors.textMuted, fontSize: 11.5, fontWeight: '600' }}>{resolved!.isEstimate ? 'Estimated total' : 'Total payable'}</Text>
              <Text style={{ color: colors.textPrimary, fontSize: 20, fontWeight: '800' }}>{formatPrice(resolved!.pricing.payable, data!.currency)}</Text>
              {resolved!.pricing.totalSavings > 0 ? <Text style={{ color: colors.highlight, fontSize: 12, fontWeight: '700' }}>You save {formatPrice(resolved!.pricing.totalSavings, data!.currency)}</Text> : null}
            </View>
            <PrimaryButton
              label="Proceed to Checkout"
              disabled={anyPending || hasUnavailable}
              accessibilityHint={hasUnavailable ? 'Remove unavailable items first' : undefined}
              onPress={() => router.push('/checkout/address')}
              style={{ flexShrink: 0 }}
            />
          </StickyBar>
          </Animated.View>
        ) : null}

        {running ? <CartHoloAnimation t={t} dismiss={dismiss} items={holoItems} /> : null}
      </View>
    </RevealContext.Provider>
  );
}

const styles = StyleSheet.create({ root: { flex: 1 } });
