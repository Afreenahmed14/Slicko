import { router } from 'expo-router';
import { CheckCircle, Crosshair, MapPinLine } from 'phosphor-react-native';
import { useEffect, useState } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, Text, TextInput, useWindowDimensions, View } from 'react-native';

import { useAddresses } from '../../hooks/useAddresses';
import { locationActions, useDeliveryLocation } from '../../hooks/useDeliveryLocation';
import { useTheme } from '../../theme/theme';
import { placeLabel } from '../../utils/place';
import { isValidPin } from '../../utils/validation';
import { BottomSheet } from '../common/BottomSheet';
import { PressableScale } from '../common/PressableScale';

type Props = { visible: boolean; onClose: () => void };

/**
 * Change delivery location. Three clearly separate sources:
 *  1. Current location — the phone's GPS (detected, not an address the customer saved)
 *  2. Saved addresses — what the customer saved in their account
 *  3. PIN code — typed in manually
 */
export function LocationSheet({ visible, onClose }: Props) {
  const { colors, typography } = useTheme();
  const { height } = useWindowDimensions();
  const { mode, manual, device } = useDeliveryLocation();
  const addresses = useAddresses();
  const [pin, setPin] = useState('');
  const [touched, setTouched] = useState(false);

  useEffect(() => {
    if (visible) {
      setPin(manual?.source === 'pin' ? manual.place.pincode : '');
      setTouched(false);
    }
  }, [visible, manual]);

  const valid = isValidPin(pin);
  const savePin = async () => {
    setTouched(true);
    if (!valid) return;
    onClose();
    await locationActions.setFromPin(pin.trim());
  };

  const Btn = ({ label, onPress, outline, loading }: { label: string; onPress: () => void; outline?: boolean; loading?: boolean }) => (
    <PressableScale accessibilityRole="button" onPress={onPress} style={[styles.btn, outline ? { borderColor: colors.accent, borderWidth: 1.5 } : { backgroundColor: colors.accent }]}>
      {loading ? <ActivityIndicator color={outline ? colors.accent : colors.onAccent} /> : <Text style={{ color: outline ? colors.accent : colors.onAccent, fontWeight: '800', fontSize: 14 }}>{label}</Text>}
    </PressableScale>
  );
  const Title = ({ children }: { children: string }) => <Text style={[styles.section, { color: colors.textMuted }]}>{children}</Text>;

  const gpsLabel = placeLabel(device.place);
  const gpsSelected = mode === 'auto' && device.status === 'ready';

  return (
    <BottomSheet visible={visible} onClose={onClose} title="Delivery location">
      <ScrollView style={{ maxHeight: height * 0.62 }} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
        {/* 1 ── current (GPS) location */}
        <Title>CURRENT LOCATION</Title>
        <View style={[styles.card, { backgroundColor: colors.surfaceMuted, borderColor: gpsSelected ? colors.accent : colors.border }]}>
          <View style={styles.cardTop}>
            <Crosshair size={22} weight="duotone" color={colors.accent} />
            <View style={{ flex: 1 }}>
              {device.status === 'ready' && gpsLabel ? (
                <>
                  <Text style={{ color: colors.textPrimary, fontWeight: '800', fontSize: 15 }}>{gpsLabel}</Text>
                  <Text style={{ color: colors.textSecondary, fontSize: 12.5 }}>
                    {[device.place?.state, device.place?.pincode].filter(Boolean).join(' · ') || 'Detected from your phone’s GPS'}
                  </Text>
                </>
              ) : device.status === 'locating' ? (
                <Text style={{ color: colors.textSecondary, fontSize: 14 }}>Detecting your location…</Text>
              ) : device.status === 'denied' ? (
                <Text style={{ color: colors.textSecondary, fontSize: 13.5 }}>Location permission is off. Allow it to see delivery options near you.</Text>
              ) : device.status === 'blocked' ? (
                <Text style={{ color: colors.textSecondary, fontSize: 13.5 }}>Location access is blocked for SLICKO. Enable it in your phone settings.</Text>
              ) : device.status === 'services_off' ? (
                <Text style={{ color: colors.textSecondary, fontSize: 13.5 }}>Your phone’s location (GPS) is turned off. Turn it on to detect where you are.</Text>
              ) : device.status === 'error' ? (
                <Text style={{ color: colors.textSecondary, fontSize: 13.5 }}>We couldn’t read your address right now. Try again, or choose a location below.</Text>
              ) : (
                <Text style={{ color: colors.textSecondary, fontSize: 13.5 }}>Use your phone’s GPS to find your delivery area.</Text>
              )}
            </View>
            {gpsSelected ? <CheckCircle size={22} weight="fill" color={colors.accent} /> : null}
          </View>
          <View style={styles.actions}>
            {device.status === 'ready' ? (
              <>
                {!gpsSelected ? <Btn label="Use this location" onPress={() => { locationActions.useCurrent(); onClose(); }} /> : null}
                <Btn label="Refresh" outline onPress={() => locationActions.refresh()} />
              </>
            ) : device.status === 'locating' ? null : device.status === 'blocked' || device.status === 'services_off' ? (
              <>
                <Btn label="Open settings" onPress={locationActions.openSettings} />
                <Btn label="Try again" outline onPress={() => locationActions.refresh()} />
              </>
            ) : (
              <Btn label={device.status === 'idle' ? 'Use current location' : device.status === 'denied' ? 'Allow location' : 'Try again'} onPress={() => locationActions.useCurrent()} />
            )}
          </View>
        </View>

        {/* 2 ── saved addresses */}
        <Title>SAVED ADDRESSES</Title>
        {addresses.status === 'loading' || addresses.status === 'idle' ? (
          <ActivityIndicator color={colors.accent} style={{ marginVertical: 12 }} />
        ) : addresses.items.length === 0 ? (
          <View style={styles.emptyRow}>
            <Text style={{ flex: 1, color: colors.textSecondary, fontSize: 13.5 }}>{addresses.status === 'error' ? 'Couldn’t load your saved addresses.' : 'You haven’t saved an address yet.'}</Text>
            <Text onPress={() => { onClose(); router.push('/checkout/address-form'); }} accessibilityRole="button" style={{ color: colors.accent, fontWeight: '800', fontSize: 13.5, padding: 4 }}>Add address</Text>
          </View>
        ) : (
          <View style={{ gap: 8 }}>
            {addresses.items.map((a) => {
              const on = mode === 'manual' && manual?.source === 'address' && manual.addressId === a.id;
              return (
                <PressableScale
                  key={a.id}
                  accessibilityRole="radio"
                  accessibilityState={{ selected: on }}
                  onPress={() => { locationActions.setFromAddress(a); onClose(); }}
                  style={[styles.addr, { borderColor: on ? colors.accent : colors.border, backgroundColor: colors.surfaceMuted }]}
                >
                  <MapPinLine size={20} weight="duotone" color={on ? colors.accent : colors.textSecondary} />
                  <View style={{ flex: 1 }}>
                    <Text numberOfLines={1} style={{ color: colors.textPrimary, fontWeight: '700', fontSize: 14 }}>{a.street}, {a.city}</Text>
                    <Text style={{ color: colors.textSecondary, fontSize: 12.5 }}>{a.type[0].toUpperCase() + a.type.slice(1)} · {a.state} {a.pincode}{a.isDefault ? ' · Default' : ''}</Text>
                  </View>
                  {on ? <CheckCircle size={20} weight="fill" color={colors.accent} /> : null}
                </PressableScale>
              );
            })}
          </View>
        )}

        {/* 3 ── PIN code */}
        <Title>OR ENTER A PIN CODE</Title>
        <View style={styles.pinRow}>
          <TextInput
            value={pin}
            onChangeText={(t) => setPin(t.replace(/\D/g, '').slice(0, 6))}
            placeholder="6-digit PIN code"
            placeholderTextColor={colors.textMuted}
            keyboardType="number-pad"
            maxLength={6}
            returnKeyType="done"
            onSubmitEditing={savePin}
            accessibilityLabel="PIN code"
            style={[styles.input, { color: colors.textPrimary, backgroundColor: colors.surfaceMuted, borderColor: touched && !valid ? colors.accent : colors.border }]}
          />
          <Btn label="Save" onPress={savePin} />
        </View>
        {touched && !valid ? <Text accessibilityLiveRegion="polite" style={[typography.caption, { color: colors.accent, marginTop: 6 }]}>Enter a valid 6-digit PIN code.</Text> : null}
        <View style={{ height: 6 }} />
      </ScrollView>
    </BottomSheet>
  );
}

const styles = StyleSheet.create({
  section: { fontSize: 11, fontWeight: '800', letterSpacing: 1, marginTop: 16, marginBottom: 8 },
  card: { borderRadius: 16, borderWidth: 1.5, padding: 14 },
  cardTop: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  actions: { flexDirection: 'row', gap: 10, marginTop: 12, flexWrap: 'wrap' },
  btn: { height: 42, borderRadius: 21, paddingHorizontal: 18, alignItems: 'center', justifyContent: 'center' },
  addr: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 12, borderRadius: 14, borderWidth: 1.5 },
  emptyRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  pinRow: { flexDirection: 'row', gap: 10, alignItems: 'center' },
  input: { flex: 1, height: 48, borderRadius: 14, borderWidth: 1, paddingHorizontal: 14, fontSize: 16, letterSpacing: 2 },
});
