import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { useTheme } from '../../theme/theme';
import type { SizeChart } from '../../types/productDetails';
import { BottomSheet } from '../common/BottomSheet';

type Props = { visible: boolean; onClose: () => void; chart: SizeChart; modelInfo?: string | null };

/** Size guide built entirely from the product's own size chart. */
export function SizeGuide({ visible, onClose, chart, modelInfo }: Props) {
  const { colors } = useTheme();
  return (
    <BottomSheet visible={visible} onClose={onClose} title="Size guide">
      {modelInfo ? <Text style={{ color: colors.textSecondary, marginBottom: 12 }}>{modelInfo}</Text> : null}
      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        <View>
          <View style={[styles.row, { backgroundColor: colors.surfaceMuted }]}>
            <Cell head w={64}>Size</Cell>
            {chart.columns.map((c) => <Cell head key={c} w={112}>{c}</Cell>)}
          </View>
          {chart.rows.map((r, i) => (
            <View key={r.size} style={[styles.row, { borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.border }, i % 2 ? { backgroundColor: colors.surfaceMuted + '80' } : null]}>
              <Cell w={64} bold>{r.size}</Cell>
              {chart.columns.map((c) => <Cell key={c} w={112}>{r.measurements[c] ?? '—'}</Cell>)}
            </View>
          ))}
        </View>
      </ScrollView>
      {chart.unit ? <Text style={{ color: colors.textMuted, fontSize: 12, marginTop: 10 }}>Measurements in {chart.unit}. Body measurements may vary slightly.</Text> : null}
    </BottomSheet>
  );
}
function Cell({ children, w, head, bold }: { children: string; w: number; head?: boolean; bold?: boolean }) {
  const { colors } = useTheme();
  return <Text style={{ width: w, paddingHorizontal: 10, paddingVertical: 11, fontSize: 13, fontWeight: head || bold ? '700' : '400', color: head ? colors.textSecondary : colors.textPrimary }}>{children}</Text>;
}
const styles = StyleSheet.create({ row: { flexDirection: 'row', borderRadius: 8 } });
