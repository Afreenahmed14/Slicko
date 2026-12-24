import { router } from 'expo-router';
import { MapPinLine, Plus } from 'phosphor-react-native';
import { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AddressCard } from '../components/address/AddressCard';
import { DeliveryInstructionsCard } from '../components/address/DeliveryInstructionsCard';
import { CheckoutSteps } from '../components/checkout/CheckoutSteps';
import { DevMockBanner } from '../components/checkout/DevMockBanner';
import { InlineNotice, OfflineBanner } from '../components/checkout/InlineNotice';
import { LoadError } from '../components/checkout/LoadError';
import { STICKY_BAR_H, StickyBar } from '../components/checkout/StickyBar';
import { ConfirmSheet } from '../components/common/ConfirmSheet';
import { EmptyState } from '../components/common/EmptyState';
import { PressableScale } from '../components/common/PressableScale';
import { PrimaryButton } from '../components/common/PrimaryButton';
import { Skeleton } from '../components/common/Skeleton';
import { SubScreen } from '../components/common/SubScreen';
import { addressActions, useAddresses } from '../hooks/useAddresses';
import { checkoutActions, checkoutSession } from '../hooks/useCheckout';
import { GUTTER } from '../theme/spacing';
import { useTheme } from '../theme/theme';
import type { Address } from '../types/address';

export default function AddressSelectionScreen() {
  const { colors, typography } = useTheme();
  const { bottom } = useSafeAreaInsets();
  const { items, status, error, busy, actionError, retry } = useAddresses();
  const { addressId } = checkoutSession.use();
  const [toDelete, setToDelete] = useState<Address | null>(null);
  const [deleting, setDeleting] = useState(false);

  // Keep the selection valid: default to the saved default address; drop a selection that no longer exists.
  useEffect(() => {
    if (status !== 'ready') return;
    if (addressId && !items.some((a) => a.id === addressId)) checkoutSession.set({ addressId: null });
    else if (!addressId) {
      const d = items.find((a) => a.isDefault);
      if (d) checkoutActions.selectAddress(d.id);
    }
  }, [status, items, addressId]);

  const confirmDelete = async () => {
    if (!toDelete) return;
    setDeleting(true);
    await addressActions.remove(toDelete.id);
    setDeleting(false);
    setToDelete(null);
  };

  const selected = items.find((a) => a.id === addressId);
  const loading = status === 'idle' || (status === 'loading' && items.length === 0);

  return (
    <SubScreen title="Delivery address">
      <CheckoutSteps current={0} />
      <ScrollView contentContainerStyle={{ paddingBottom: bottom + STICKY_BAR_H + 32 }} showsVerticalScrollIndicator={false}>
        <DevMockBanner />
        <OfflineBanner />
        <InlineNotice message={actionError} onDismiss={addressActions.dismissError} />

        {status === 'error' ? (
          <LoadError error={error} onRetry={retry} what="your addresses" />
        ) : loading ? (
          <View style={{ paddingHorizontal: GUTTER, gap: 12 }}>
            <Skeleton style={{ height: 130, borderRadius: 18 }} />
            <Skeleton style={{ height: 130, borderRadius: 18 }} />
          </View>
        ) : (
          <>
            <PressableScale onPress={() => router.push('/checkout/address-form')} accessibilityRole="button" accessibilityLabel="Add new address" style={[styles.add, { borderColor: colors.accent, backgroundColor: colors.surface }]}>
              <Plus size={20} weight="bold" color={colors.accent} />
              <Text style={{ color: colors.accent, fontWeight: '800', fontSize: 15 }}>Add new address</Text>
            </PressableScale>

            {items.length === 0 ? (
              <EmptyState icon={MapPinLine} title="No saved addresses" message="Add a delivery address to continue. You can also pick it on the map." />
            ) : (
              <View style={{ paddingHorizontal: GUTTER, gap: 12 }} accessibilityRole="radiogroup">
                <Text style={[typography.heading, { color: colors.textPrimary }]}>Saved addresses</Text>
                {items.map((a) => (
                  <AddressCard
                    key={a.id}
                    address={a}
                    selected={a.id === addressId}
                    onSelect={() => checkoutActions.selectAddress(a.id)}
                    onEdit={() => router.push({ pathname: '/checkout/address-form', params: { id: a.id } })}
                    onDelete={() => setToDelete(a)}
                    onMakeDefault={busy ? undefined : () => addressActions.setDefault(a.id)}
                  />
                ))}
              </View>
            )}

            {items.length > 0 ? (
              <View style={{ marginTop: 22 }}>
                <DeliveryInstructionsCard />
              </View>
            ) : null}
          </>
        )}
      </ScrollView>

      <StickyBar>
        <PrimaryButton label="Deliver to this address" disabled={!selected || busy} onPress={() => router.push('/checkout/summary')} style={{ flex: 1 }} />
      </StickyBar>

      <ConfirmSheet
        visible={!!toDelete}
        title="Delete this address?"
        message={toDelete ? `${toDelete.fullName}, ${toDelete.street}, ${toDelete.city} will be removed from your saved addresses.` : ''}
        confirmLabel="Delete"
        loading={deleting}
        onConfirm={confirmDelete}
        onCancel={() => setToDelete(null)}
      />
    </SubScreen>
  );
}

const styles = StyleSheet.create({
  add: { marginHorizontal: GUTTER, marginBottom: 18, height: 54, borderRadius: 18, borderWidth: 1.5, borderStyle: 'dashed', flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 },
});
