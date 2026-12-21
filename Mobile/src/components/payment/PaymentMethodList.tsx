import { Bank, CreditCard, DeviceMobile, HandCoins } from 'phosphor-react-native';
import { StyleSheet, Text, View } from 'react-native';

import { elevation, useTheme } from '../../theme/theme';
import type { PaymentMethod, PaymentMethodId } from '../../types/checkout';
import { PressableScale } from '../common/PressableScale';

const ICON: Record<PaymentMethodId, typeof Bank> = { upi: DeviceMobile, credit_card: CreditCard, debit_card: CreditCard, net_banking: Bank, cod: HandCoins };

type Props = { methods: PaymentMethod[]; selected: PaymentMethodId | null; disabled?: boolean; onSelect: (id: PaymentMethodId) => void };

/** Selectable payment methods. Availability (e.g. COD eligibility) comes from the backend response. */
export function PaymentMethodList({ methods, selected, disabled, onSelect }: Props) {
  const theme = useTheme();
  const { colors } = theme;
  return (
    <View style={{ gap: 10 }} accessibilityRole="radiogroup">
      {methods.map((m) => {
        const on = selected === m.id;
        const off = !m.available || disabled;
        const Ico = ICON[m.id] ?? CreditCard;
        return (
          <PressableScale
            key={m.id}
            onPress={off ? undefined : () => onSelect(m.id)}
            scaleTo={0.985}
            accessibilityRole="radio"
            accessibilityState={{ selected: on, disabled: off }}
            accessibilityLabel={`${m.label}${m.available ? '' : `, unavailable. ${m.unavailableReason ?? ''}`}`}
            style={[styles.row, elevation(theme, 1), { backgroundColor: colors.card, borderColor: on ? colors.accent : colors.border, borderWidth: on ? 2 : StyleSheet.hairlineWidth * 2, opacity: off ? 0.5 : 1 }]}
          >
            <View style={[styles.icon, { backgroundColor: colors.surfaceMuted }]}>
              <Ico size={22} weight="duotone" color={on ? colors.accent : colors.textSecondary} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={{ color: colors.textPrimary, fontWeight: '800', fontSize: 15 }}>{m.label}</Text>
              <Text style={{ color: m.available ? colors.textSecondary : colors.accent, fontSize: 12.5, marginTop: 1 }}>{m.available ? m.description : m.unavailableReason ?? 'Unavailable'}</Text>
            </View>
            <View style={[styles.radio, { borderColor: on ? colors.accent : colors.border }]}>{on ? <View style={[styles.dot, { backgroundColor: colors.accent }]} /> : null}</View>
          </PressableScale>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14, borderRadius: 18 },
  icon: { width: 44, height: 44, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  radio: { width: 22, height: 22, borderRadius: 11, borderWidth: 2, alignItems: 'center', justifyContent: 'center' },
  dot: { width: 11, height: 11, borderRadius: 6 },
});
