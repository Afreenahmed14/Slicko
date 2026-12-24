import { CaretDown, MapPin } from 'phosphor-react-native';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { useDeliveryLocation } from '../../hooks/useDeliveryLocation';
import { useTheme } from '../../theme/theme';
import { LocationSheet } from './LocationSheet';

/** "DELIVERING TO · Locality, City ⌄" — opens the change-location sheet. */
export function LocationSelector() {
  const { colors } = useTheme();
  const { hydrated, label, device, mode } = useDeliveryLocation();
  const [open, setOpen] = useState(false);

  const detecting = mode === 'auto' && !label && (device.status === 'locating' || !hydrated);
  const value = label ?? (detecting ? 'Detecting location…' : 'Select delivery location');

  return (
    <>
      <Pressable
        onPress={() => setOpen(true)}
        accessibilityRole="button"
        accessibilityLabel={label ? `Delivering to ${label}. Change location` : 'Select delivery location'}
        hitSlop={8}
        style={styles.row}
      >
        <MapPin size={20} weight="fill" color={colors.accent} />
        <View style={styles.col}>
          <Text style={[styles.label, { color: colors.textMuted }]}>DELIVERING TO</Text>
          <Text numberOfLines={1} style={[styles.value, { color: colors.textPrimary }]}>{value}</Text>
        </View>
        <CaretDown size={14} weight="bold" color={colors.textPrimary} />
      </Pressable>
      <LocationSheet visible={open} onClose={() => setOpen(false)} />
    </>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 6, alignSelf: 'flex-start', maxWidth: '100%', minHeight: 34 },
  col: { flexShrink: 1 },
  label: { fontSize: 9.5, fontWeight: '800', letterSpacing: 1.1 },
  value: { fontSize: 14, fontWeight: '700', marginTop: -1 },
});
