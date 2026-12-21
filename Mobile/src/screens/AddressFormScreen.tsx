import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { Briefcase, CaretDown, House, MapPin, MapTrifold } from 'phosphor-react-native';
import { useCallback, useEffect, useRef, useState } from 'react';
import { FlatList, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Switch, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Field } from '../components/address/Field';
import { BottomSheet } from '../components/common/BottomSheet';
import { PrimaryButton } from '../components/common/PrimaryButton';
import { PressableScale } from '../components/common/PressableScale';
import { SubScreen } from '../components/common/SubScreen';
import { DevMockBanner } from '../components/checkout/DevMockBanner';
import { InlineNotice } from '../components/checkout/InlineNotice';
import { INDIAN_STATES, matchState } from '../constants/indianStates';
import { addressActions, useAddresses } from '../hooks/useAddresses';
import { checkoutActions } from '../hooks/useCheckout';
import { ApiError } from '../services/apiClient';
import { errorMessage } from '../services/commerce/http';
import { addressDraft, clearAddressDraft } from '../store/addressDraft';
import { GUTTER } from '../theme/spacing';
import { useTheme } from '../theme/theme';
import type { AddressInput, AddressType } from '../types/address';
import { cleanMobile, isValidMobile, isValidPin } from '../utils/validation';

type Form = { fullName: string; mobile: string; pincode: string; houseNo: string; street: string; landmark: string; city: string; state: string; type: AddressType; isDefault: boolean };
type Errors = Partial<Record<keyof Form, string>>;
const EMPTY: Form = { fullName: '', mobile: '', pincode: '', houseNo: '', street: '', landmark: '', city: '', state: '', type: 'home', isDefault: false };

function validate(v: Form): Errors {
  const e: Errors = {};
  if (v.fullName.trim().length < 2) e.fullName = 'Enter the recipient’s full name.';
  if (!isValidMobile(v.mobile)) e.mobile = 'Enter a valid 10-digit mobile number.';
  if (!isValidPin(v.pincode)) e.pincode = 'Enter a valid 6-digit PIN code.';
  if (!v.houseNo.trim()) e.houseNo = 'Enter your house / flat number.';
  if (!v.street.trim()) e.street = 'Enter your street or area.';
  if (!v.city.trim()) e.city = 'Enter your city.';
  if (!v.state.trim()) e.state = 'Select your state.';
  return e;
}

const TYPES: { id: AddressType; label: string; icon: typeof House }[] = [
  { id: 'home', label: 'Home', icon: House },
  { id: 'work', label: 'Work', icon: Briefcase },
  { id: 'other', label: 'Other', icon: MapPin },
];

export default function AddressFormScreen() {
  const { colors, typography } = useTheme();
  const { bottom } = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id?: string }>();
  const { items, status } = useAddresses();
  const editing = id ? items.find((a) => a.id === id) : undefined;

  const [v, setV] = useState<Form>(EMPTY);
  const [errors, setErrors] = useState<Errors>({});
  const [coords, setCoords] = useState<{ latitude: number; longitude: number } | null>(null);
  const [fromMap, setFromMap] = useState(false);
  const [stateSheet, setStateSheet] = useState(false);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const seeded = useRef(false);

  // Edit mode: seed once from the saved address.
  useEffect(() => {
    if (editing && !seeded.current) {
      seeded.current = true;
      setV({ fullName: editing.fullName, mobile: editing.mobile, pincode: editing.pincode, houseNo: editing.houseNo, street: editing.street, landmark: editing.landmark ?? '', city: editing.city, state: editing.state, type: editing.type, isDefault: editing.isDefault });
      if (editing.latitude != null && editing.longitude != null) setCoords({ latitude: editing.latitude, longitude: editing.longitude });
    }
  }, [editing]);

  // Returning from the map screen: merge the confirmed location, keep everything editable.
  useFocusEffect(
    useCallback(() => {
      const d = addressDraft.get();
      if (d.latitude == null || d.longitude == null) return;
      const f = d.fields;
      setCoords({ latitude: d.latitude, longitude: d.longitude });
      setFromMap(true);
      if (f) setV((cur) => ({ ...cur, houseNo: f.houseNo || cur.houseNo, street: f.street || cur.street, city: f.city || cur.city, state: matchState(f.state) || cur.state, pincode: f.pincode || cur.pincode }));
      clearAddressDraft();
    }, []),
  );

  const set = <K extends keyof Form>(k: K, val: Form[K]) => {
    setV((c) => ({ ...c, [k]: val }));
    if (errors[k]) setErrors((e) => ({ ...e, [k]: undefined }));
  };

  const save = async () => {
    if (saving) return;
    const e = validate(v);
    setErrors(e);
    setFormError(null);
    if (Object.keys(e).length) return;
    const input: AddressInput = {
      fullName: v.fullName.trim(), mobile: cleanMobile(v.mobile), pincode: v.pincode.trim(), houseNo: v.houseNo.trim(), street: v.street.trim(),
      landmark: v.landmark.trim() || null, city: v.city.trim(), state: v.state, type: v.type, isDefault: v.isDefault,
      latitude: coords?.latitude ?? null, longitude: coords?.longitude ?? null,
    };
    setSaving(true);
    const r = editing ? await addressActions.update(editing.id, input) : await addressActions.add(input);
    setSaving(false);
    if (r.ok) {
      if (!editing) checkoutActions.selectAddress(r.value.id);
      router.back();
      return;
    }
    if (r.error instanceof ApiError && r.error.fields) setErrors(r.error.fields as Errors);
    setFormError(errorMessage(r.error));
  };

  const title = id ? 'Edit address' : 'Add new address';
  return (
    <SubScreen title={title}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
        <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ paddingBottom: bottom + 120, paddingTop: 4 }} showsVerticalScrollIndicator={false}>
          <DevMockBanner />
          <InlineNotice message={formError} onDismiss={() => setFormError(null)} />
          {id && !editing && status === 'ready' ? <InlineNotice message="This address could not be found. It may have been deleted." /> : null}

          <View style={{ paddingHorizontal: GUTTER }}>
            <PressableScale
              onPress={() => router.push('/checkout/address-map')}
              accessibilityRole="button"
              accessibilityLabel="Select location on map"
              style={[styles.mapBtn, { borderColor: colors.accent, backgroundColor: colors.surface }]}
            >
              <MapTrifold size={22} weight="duotone" color={colors.accent} />
              <View style={{ flex: 1 }}>
                <Text style={{ color: colors.textPrimary, fontWeight: '800', fontSize: 14.5 }}>{coords ? 'Change location on map' : 'Select on map'}</Text>
                <Text style={{ color: colors.textSecondary, fontSize: 12.5 }}>{fromMap ? 'Location added. Review the details below.' : 'Optional — fills in the address for you'}</Text>
              </View>
            </PressableScale>

            <Text style={[typography.heading, { color: colors.textPrimary, marginTop: 22, marginBottom: 12 }]}>Contact</Text>
            <Field label="Full name" value={v.fullName} onChangeText={(t) => set('fullName', t)} error={errors.fullName} autoComplete="name" textContentType="name" returnKeyType="next" />
            <Field label="Mobile number" value={v.mobile} onChangeText={(t) => set('mobile', t.replace(/[^\d+]/g, '').slice(0, 13))} error={errors.mobile} keyboardType="phone-pad" autoComplete="tel" textContentType="telephoneNumber" placeholder="10-digit mobile number" />

            <Text style={[typography.heading, { color: colors.textPrimary, marginTop: 10, marginBottom: 12 }]}>Address</Text>
            <Field label="PIN code" value={v.pincode} onChangeText={(t) => set('pincode', t.replace(/\D/g, '').slice(0, 6))} error={errors.pincode} keyboardType="number-pad" maxLength={6} autoComplete="postal-code" textContentType="postalCode" />
            <Field label="House / Flat number" value={v.houseNo} onChangeText={(t) => set('houseNo', t)} error={errors.houseNo} />
            <Field label="Street / Area" value={v.street} onChangeText={(t) => set('street', t)} error={errors.street} textContentType="streetAddressLine1" />
            <Field label="Landmark" optional value={v.landmark} onChangeText={(t) => set('landmark', t)} error={errors.landmark} />
            <Field label="City" value={v.city} onChangeText={(t) => set('city', t)} error={errors.city} textContentType="addressCity" />

            <Text style={[styles.label, { color: colors.textSecondary }]}>State</Text>
            <Pressable
              onPress={() => setStateSheet(true)}
              accessibilityRole="button"
              accessibilityLabel={`State, ${v.state || 'not selected'}`}
              style={[styles.select, { backgroundColor: colors.surface, borderColor: errors.state ? colors.accent : colors.border }]}
            >
              <Text style={{ flex: 1, color: v.state ? colors.textPrimary : colors.textMuted, fontSize: 15 }}>{v.state || 'Select state'}</Text>
              <CaretDown size={16} color={colors.textMuted} />
            </Pressable>
            {errors.state ? <Text style={[styles.err, { color: colors.accent }]}>{errors.state}</Text> : null}

            <Text style={[styles.label, { color: colors.textSecondary, marginTop: 16 }]}>Address type</Text>
            <View style={styles.types}>
              {TYPES.map((t) => {
                const on = v.type === t.id;
                return (
                  <PressableScale key={t.id} onPress={() => set('type', t.id)} accessibilityRole="radio" accessibilityState={{ selected: on }} style={[styles.type, on ? { backgroundColor: colors.accent } : { backgroundColor: colors.surfaceMuted }]}>
                    <t.icon size={16} weight={on ? 'fill' : 'regular'} color={on ? colors.onAccent : colors.textPrimary} />
                    <Text style={{ color: on ? colors.onAccent : colors.textPrimary, fontWeight: '700', fontSize: 14 }}>{t.label}</Text>
                  </PressableScale>
                );
              })}
            </View>

            <View style={styles.defaultRow}>
              <Text style={{ flex: 1, color: colors.textPrimary, fontSize: 14.5, fontWeight: '600' }}>Make this my default address</Text>
              <Switch value={v.isDefault} onValueChange={(x) => set('isDefault', x)} trackColor={{ true: colors.accent, false: colors.border }} accessibilityLabel="Make this my default address" />
            </View>
          </View>
        </ScrollView>

        <View style={[styles.footer, { backgroundColor: colors.surface, borderColor: colors.border, paddingBottom: bottom + 12 }]}>
          <PrimaryButton label={editing ? 'Save changes' : 'Save address'} onPress={save} loading={saving} disabled={!!id && !editing} style={{ flex: 1 }} />
        </View>
      </KeyboardAvoidingView>

      <BottomSheet visible={stateSheet} onClose={() => setStateSheet(false)} title="Select state">
        <FlatList
          data={INDIAN_STATES as readonly string[]}
          keyExtractor={(s) => s}
          style={{ maxHeight: 380 }}
          renderItem={({ item }) => (
            <Pressable
              onPress={() => {
                set('state', item);
                setStateSheet(false);
              }}
              accessibilityRole="button"
              style={{ paddingVertical: 13 }}
            >
              <Text style={{ color: item === v.state ? colors.accent : colors.textPrimary, fontWeight: item === v.state ? '800' : '500', fontSize: 15.5 }}>{item}</Text>
            </Pressable>
          )}
        />
      </BottomSheet>
    </SubScreen>
  );
}

const styles = StyleSheet.create({
  mapBtn: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14, borderRadius: 16, borderWidth: 1.5, borderStyle: 'dashed' },
  label: { fontSize: 13, fontWeight: '700', marginBottom: 6 },
  select: { minHeight: 48, borderRadius: 14, borderWidth: 1, paddingHorizontal: 14, flexDirection: 'row', alignItems: 'center' },
  err: { fontSize: 12, marginTop: 5, fontWeight: '600' },
  types: { flexDirection: 'row', gap: 10 },
  type: { flexDirection: 'row', alignItems: 'center', gap: 6, height: 40, paddingHorizontal: 18, borderRadius: 20 },
  defaultRow: { flexDirection: 'row', alignItems: 'center', gap: 12, marginTop: 20 },
  footer: { position: 'absolute', left: 0, right: 0, bottom: 0, flexDirection: 'row', paddingHorizontal: 20, paddingTop: 12, borderTopWidth: StyleSheet.hairlineWidth * 2 },
});
