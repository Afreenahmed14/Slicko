import { Briefcase, House, MapPin, PencilSimple, Trash } from 'phosphor-react-native';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { elevation, useTheme } from '../../theme/theme';
import type { Address, AddressType } from '../../types/address';
import { PressableScale } from '../common/PressableScale';

const TYPE: Record<AddressType, { label: string; icon: typeof House }> = {
  home: { label: 'Home', icon: House },
  work: { label: 'Work', icon: Briefcase },
  other: { label: 'Other', icon: MapPin },
};

export const formatAddressLines = (a: Address) =>
  [[a.houseNo, a.street].filter(Boolean).join(', '), a.landmark ? `Landmark: ${a.landmark}` : null, `${a.city}, ${a.state} ${a.pincode}`].filter(Boolean) as string[];

type Props = {
  address: Address;
  selected?: boolean;
  onSelect?: () => void;
  onEdit?: () => void;
  onDelete?: () => void;
  onMakeDefault?: () => void;
};

export function AddressCard({ address, selected, onSelect, onEdit, onDelete, onMakeDefault }: Props) {
  const theme = useTheme();
  const { colors } = theme;
  const T = TYPE[address.type];
  const selectable = !!onSelect;
  return (
    <PressableScale
      onPress={onSelect}
      scaleTo={0.985}
      accessibilityRole={selectable ? 'radio' : undefined}
      accessibilityState={selectable ? { selected: !!selected } : undefined}
      accessibilityLabel={`${T.label} address for ${address.fullName}${address.isDefault ? ', default' : ''}`}
      style={[styles.card, elevation(theme, 1), { backgroundColor: colors.card, borderColor: selected ? colors.accent : colors.border, borderWidth: selected ? 2 : StyleSheet.hairlineWidth * 2 }]}
    >
      {selectable ? (
        <View style={[styles.radio, { borderColor: selected ? colors.accent : colors.border }]}>{selected ? <View style={[styles.radioDot, { backgroundColor: colors.accent }]} /> : null}</View>
      ) : null}
      <View style={{ flex: 1, minWidth: 0 }}>
        <View style={styles.top}>
          <Text numberOfLines={1} style={{ color: colors.textPrimary, fontWeight: '800', fontSize: 15, flexShrink: 1 }}>{address.fullName}</Text>
          <View style={[styles.chip, { backgroundColor: colors.surfaceMuted }]}>
            <T.icon size={12} weight="bold" color={colors.textSecondary} />
            <Text style={{ color: colors.textSecondary, fontSize: 11, fontWeight: '700' }}>{T.label}</Text>
          </View>
          {address.isDefault ? (
            <View style={[styles.chip, { backgroundColor: colors.accent }]}>
              <Text style={{ color: colors.onAccent, fontSize: 11, fontWeight: '800' }}>Default</Text>
            </View>
          ) : null}
        </View>
        <Text style={{ color: colors.textSecondary, fontSize: 13, marginTop: 2 }}>+91 {address.mobile}</Text>
        {formatAddressLines(address).map((l) => (
          <Text key={l} style={{ color: colors.textPrimary, fontSize: 13.5, lineHeight: 19, marginTop: 1 }}>{l}</Text>
        ))}
        {onEdit || onDelete || (onMakeDefault && !address.isDefault) ? (
          <View style={styles.actions}>
            {onEdit ? (
              <Pressable onPress={onEdit} hitSlop={8} accessibilityRole="button" accessibilityLabel={`Edit address for ${address.fullName}`} style={styles.act}>
                <PencilSimple size={15} color={colors.textSecondary} />
                <Text style={[styles.actText, { color: colors.textSecondary }]}>Edit</Text>
              </Pressable>
            ) : null}
            {onDelete ? (
              <Pressable onPress={onDelete} hitSlop={8} accessibilityRole="button" accessibilityLabel={`Delete address for ${address.fullName}`} style={styles.act}>
                <Trash size={15} color={colors.accent} />
                <Text style={[styles.actText, { color: colors.accent }]}>Delete</Text>
              </Pressable>
            ) : null}
            {onMakeDefault && !address.isDefault ? (
              <Pressable onPress={onMakeDefault} hitSlop={8} accessibilityRole="button" accessibilityLabel="Make this the default address" style={styles.act}>
                <Text style={[styles.actText, { color: colors.accent }]}>Make default</Text>
              </Pressable>
            ) : null}
          </View>
        ) : null}
      </View>
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  card: { flexDirection: 'row', gap: 12, padding: 14, borderRadius: 18 },
  radio: { width: 22, height: 22, borderRadius: 11, borderWidth: 2, alignItems: 'center', justifyContent: 'center', marginTop: 2 },
  radioDot: { width: 11, height: 11, borderRadius: 6 },
  top: { flexDirection: 'row', alignItems: 'center', gap: 8, flexWrap: 'wrap' },
  chip: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 8, height: 20, borderRadius: 10 },
  actions: { flexDirection: 'row', gap: 18, marginTop: 10, flexWrap: 'wrap' },
  act: { flexDirection: 'row', alignItems: 'center', gap: 5, minHeight: 26 },
  actText: { fontSize: 13, fontWeight: '700' },
});
