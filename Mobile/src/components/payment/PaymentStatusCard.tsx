import { CheckCircle, WarningCircle } from 'phosphor-react-native';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';

import type { PayPhase } from '../../hooks/usePayment';
import { GUTTER } from '../../theme/spacing';
import { useTheme } from '../../theme/theme';
import type { PaymentMethodId } from '../../types/checkout';
import { PAYMENT_METHOD_LABEL } from '../../utils/orderLabels';
import { formatPrice } from '../../utils/format';
import { PrimaryButton } from '../common/PrimaryButton';

const PHASE_TEXT: Record<PayPhase, string> = {
  idle: 'Not started',
  creating_order: 'Creating your order…',
  initiating: 'Starting secure payment…',
  awaiting_gateway: 'Waiting for payment to complete…',
  verifying: 'Confirming your payment…',
  success: 'Payment confirmed',
  failed: 'Payment failed',
};

type Props = { phase: PayPhase; error: string | null; method: PaymentMethodId | null; amount: number; currency: string; onRetry: () => void };

/** Shows selected method, amount, current status, loading / error states and a retry action. */
export function PaymentStatusCard({ phase, error, method, amount, currency, onRetry }: Props) {
  const { colors } = useTheme();
  const busy = phase === 'creating_order' || phase === 'initiating' || phase === 'awaiting_gateway' || phase === 'verifying';
  const failed = phase === 'failed';
  return (
    <View accessibilityLiveRegion="polite" style={[styles.card, { backgroundColor: colors.card, borderColor: failed ? colors.accent : colors.border }]}>
      <View style={styles.row}>
        <Text style={{ color: colors.textSecondary, fontSize: 13 }}>Method</Text>
        <Text style={{ color: colors.textPrimary, fontWeight: '700', fontSize: 14 }}>{method ? PAYMENT_METHOD_LABEL[method] : 'Not selected'}</Text>
      </View>
      <View style={styles.row}>
        <Text style={{ color: colors.textSecondary, fontSize: 13 }}>Amount payable</Text>
        <Text style={{ color: colors.textPrimary, fontWeight: '800', fontSize: 15 }}>{formatPrice(amount, currency)}</Text>
      </View>
      <View style={styles.row}>
        <Text style={{ color: colors.textSecondary, fontSize: 13 }}>Status</Text>
        <View style={styles.status}>
          {busy ? <ActivityIndicator size="small" color={colors.accent} /> : null}
          {phase === 'success' ? <CheckCircle size={18} weight="fill" color={colors.highlight} /> : null}
          {failed ? <WarningCircle size={18} weight="fill" color={colors.accent} /> : null}
          <Text style={{ color: failed ? colors.accent : colors.textPrimary, fontWeight: '700', fontSize: 14 }}>{PHASE_TEXT[phase]}</Text>
        </View>
      </View>
      {failed && error ? <Text style={{ color: colors.accent, fontSize: 13, lineHeight: 18, marginTop: 8 }}>{error}</Text> : null}
      {failed ? <PrimaryButton label="Retry payment" onPress={onRetry} style={{ marginTop: 12, height: 44 }} /> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: { marginHorizontal: GUTTER, marginTop: 16, padding: 14, borderRadius: 18, borderWidth: 1.5 },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 4 },
  status: { flexDirection: 'row', alignItems: 'center', gap: 6 },
});
