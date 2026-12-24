import { Ruler } from 'phosphor-react-native';
import { memo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { brand } from '../../theme/colors';
import { GUTTER } from '../../theme/spacing';
import { useTheme } from '../../theme/theme';
import type { SizeChart, SizeStock } from '../../types/productDetails';
import { LOW_STOCK } from './variantUtils';
import { SizeGuide } from './SizeGuide';

type Props = { sizes: SizeStock[]; selected: string | null; onSelect: (s: string) => void; chart?: SizeChart | null; modelInfo?: string | null; error?: boolean };

export const SizeSelector = memo(function SizeSelector({ sizes, selected, onSelect, chart, modelInfo, error }: Props) {
  const { colors, typography } = useTheme();
  const [guide, setGuide] = useState(false);
  return (
    <View style={styles.wrap}>
      <View style={styles.head}>
        <Text style={[typography.heading, { color: error ? colors.accent : colors.textPrimary, fontSize: 15 }]}>{error ? 'Select a size' : 'Size'}</Text>
        {chart?.rows.length ? (
          <Pressable onPress={() => setGuide(true)} hitSlop={8} accessibilityRole="button" accessibilityLabel="Open size guide" style={styles.guideBtn}>
            <Ruler size={16} color={colors.accent} weight="bold" />
            <Text style={{ color: colors.accent, fontWeight: '700', fontSize: 13 }}>Size guide</Text>
          </Pressable>
        ) : null}
      </View>
      <View style={styles.row} accessibilityRole="radiogroup">
        {sizes.map((s) => {
          const out = s.stock <= 0;
          const on = s.size === selected;
          return (
            <Pressable
              key={s.size}
              disabled={out}
              onPress={() => onSelect(s.size)}
              accessibilityRole="radio"
              accessibilityLabel={`Size ${s.size}${out ? ', sold out' : s.stock <= LOW_STOCK ? `, only ${s.stock} left` : ''}`}
              accessibilityState={{ selected: on, disabled: out }}
              style={[styles.chip, { borderColor: on ? brand.orange : error ? colors.accent : colors.border, backgroundColor: on ? brand.orange + '1F' : colors.surface, opacity: out ? 0.5 : 1 }]}
            >
              <Text style={{ color: on ? brand.orange : colors.textPrimary, fontWeight: on ? '800' : '600', fontSize: 14, textDecorationLine: out ? 'line-through' : 'none' }}>{s.size}</Text>
              {!out && s.stock <= LOW_STOCK ? <Text style={{ color: brand.orange, fontSize: 9.5, fontWeight: '700' }}>{s.stock} left</Text> : null}
            </Pressable>
          );
        })}
      </View>
      {modelInfo ? <Text style={{ color: colors.textMuted, fontSize: 12.5, marginTop: 10 }}>{modelInfo}</Text> : null}
      {chart ? <SizeGuide visible={guide} onClose={() => setGuide(false)} chart={chart} modelInfo={modelInfo} /> : null}
    </View>
  );
});
const styles = StyleSheet.create({
  wrap: { paddingHorizontal: GUTTER, paddingTop: 22 },
  head: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  guideBtn: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginTop: 12 },
  chip: { minWidth: 52, height: 48, paddingHorizontal: 12, borderRadius: 14, borderWidth: 1.5, alignItems: 'center', justifyContent: 'center' },
});
