import { router } from 'expo-router';
import { CheckCircle, MapPin, RadioButton } from 'phosphor-react-native';
import { useEffect } from 'react';
import { StyleSheet, Switch, Text, View } from 'react-native';

import { EmptyState } from '../../components/common/EmptyState';
import { PressableScale } from '../../components/common/PressableScale';
import { useAddresses } from '../../hooks/useAddresses';
import { createPersistedSet } from '../../store/persistedSet';
import { brand } from '../../theme/colors';
import { useTheme } from '../../theme/theme';
import { Card, Page } from './shared';

const languageStore = createPersistedSet('slicko.language');
const mutedStore = createPersistedSet('slicko.mutedNotifications');

export function SavedAddressesScreen() {
  const { colors, typography } = useTheme();
  const { items, load, remove, setDefault } = useAddresses();
  useEffect(() => {
    load();
  }, [load]);
  const link = { color: colors.accent, fontWeight: '700' as const };
  return (
    <Page title="Saved Address">
      {items.length === 0 ? <EmptyState icon={MapPin} title="No saved addresses yet" /> : null}
      {items.map((a) => (
        <Card key={a.id}>
          <Text style={[typography.body, { color: colors.textPrimary, fontWeight: '700' }]}>{a.fullName}{a.isDefault ? '  (Default)' : ''}</Text>
          <Text style={[typography.caption, { color: colors.textSecondary, marginTop: 4 }]}>{`${a.houseNo}, ${a.street}\n${a.city}, ${a.state} ${a.pincode}\n${a.mobile}`}</Text>
          <View style={styles.links}>
            <Text accessibilityRole="button" style={link} onPress={() => router.push({ pathname: '/checkout/address-form', params: { id: a.id } })}>Edit</Text>
            <Text accessibilityRole="button" style={link} onPress={() => remove(a.id)}>Delete</Text>
            {a.isDefault ? null : <Text accessibilityRole="button" style={link} onPress={() => setDefault(a.id)}>Set as default</Text>}
          </View>
        </Card>
      ))}
      <PressableScale onPress={() => router.push('/checkout/address-form')} accessibilityRole="button" style={[styles.add, { borderColor: colors.accent }]}>
        <Text style={link}>+ Add new address</Text>
      </PressableScale>
    </Page>
  );
}

const LANGUAGES = ['English', 'हिन्दी', 'ಕನ್ನಡ', 'தமிழ்', 'తెలుగు', 'മലയാളം'];

export function LanguageScreen() {
  const { colors, typography } = useTheme();
  const selected = languageStore.use().items[0] ?? 'English';
  return (
    <Page title="Change Language" note="Your choice is saved. App text stays in English until translations are added.">
      {LANGUAGES.map((l) => (
        <PressableScale key={l} accessibilityRole="radio" accessibilityState={{ selected: l === selected }} onPress={() => { languageStore.clear(); languageStore.toggle(l); }}>
          <Card>
            <View style={styles.row}>
              <Text style={[typography.body, { color: colors.textPrimary, flex: 1 }]}>{l}</Text>
              {l === selected ? <CheckCircle size={22} weight="fill" color={colors.accent} /> : <RadioButton size={22} color={colors.textMuted} />}
            </View>
          </Card>
        </PressableScale>
      ))}
    </Page>
  );
}

const ALERTS = [['Order updates', 'Shipping and delivery status'], ['Offers and coupons', 'Sales and new coupons'], ['Price drops', 'On wishlisted products'], ['Back in stock', 'Items you asked about']];

export function NotificationSettingsScreen() {
  const { colors, typography } = useTheme();
  const muted = mutedStore.use().items;
  return (
    <Page title="Notification Settings" note="Saved on this phone. Sending notifications needs the backend.">
      {ALERTS.map(([title, sub]) => (
        <Card key={title}>
          <View style={styles.row}>
            <View style={{ flex: 1 }}>
              <Text style={[typography.body, { color: colors.textPrimary, fontWeight: '700' }]}>{title}</Text>
              <Text style={[typography.caption, { color: colors.textSecondary }]}>{sub}</Text>
            </View>
            <Switch value={!muted.includes(title)} onValueChange={() => mutedStore.toggle(title)} trackColor={{ true: brand.pink, false: colors.border }} thumbColor="#FFFFFF" accessibilityLabel={title} />
          </View>
        </Card>
      ))}
    </Page>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  links: { flexDirection: 'row', gap: 20, marginTop: 12 },
  add: { borderWidth: 1, borderStyle: 'dashed', borderRadius: 16, padding: 16, alignItems: 'center' },
});
