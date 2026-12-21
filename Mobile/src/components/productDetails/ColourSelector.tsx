import { Check } from 'phosphor-react-native';
import { memo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { brand } from '../../theme/colors';
import { GUTTER } from '../../theme/spacing';
import { useTheme } from '../../theme/theme';
import type { ColourVariant } from '../../types/productDetails';
import { colourStock } from './variantUtils';

type Props = { colours: ColourVariant[]; selectedId: string | null; onSelect: (c: ColourVariant) => void };

const isLight = (hex: string) => {
  const m = /^#?([0-9a-f]{6})$/i.exec(hex);
  if (!m) return false;
  const n = parseInt(m[1], 16);
  return ((n >> 16) * 299 + ((n >> 8) & 255) * 587 + (n & 255) * 114) / 1000 > 200;
};

export const ColourSelector = memo(function ColourSelector({ colours, selectedId, onSelect }: Props) {
  const { colors, typography } = useTheme();
  const sel = colours.find((c) => c.id === selectedId);
  return (
    <View style={styles.wrap}>
      <Text style={[typography.heading, { color: colors.textPrimary, fontSize: 15 }]}>
        Colour{sel ? <Text style={{ fontWeight: '500', color: colors.textSecondary }}>  ·  {sel.name}</Text> : null}
      </Text>
      <View style={styles.row} accessibilityRole="radiogroup">
        {colours.map((c) => {
          const out = colourStock(c) <= 0;
          const on = c.id === selectedId;
          return (
            <Pressable
              key={c.id}
              disabled={out}
              onPress={() => onSelect(c)}
              accessibilityRole="radio"
              accessibilityLabel={`${c.name}${out ? ', unavailable' : ''}`}
              accessibilityState={{ selected: on, disabled: out }}
              style={[styles.ring, { borderColor: on ? brand.orange : 'transparent' }]}
            >
              <View style={[styles.swatch, { backgroundColor: c.hex, borderColor: isLight(c.hex) ? colors.border : 'transparent', opacity: out ? 0.4 : 1 }]}>
                {on ? <Check size={16} weight="bold" color={isLight(c.hex) ? '#080F2B' : '#fff'} /> : null}
                {out ? <View style={[styles.strike, { backgroundColor: colors.textMuted }]} /> : null}
              </View>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
});
const styles = StyleSheet.create({
  wrap: { paddingHorizontal: GUTTER, paddingTop: 22 },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginTop: 12 },
  ring: { width: 44, height: 44, borderRadius: 22, borderWidth: 2, alignItems: 'center', justifyContent: 'center' },
  swatch: { width: 34, height: 34, borderRadius: 17, borderWidth: StyleSheet.hairlineWidth * 2, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  strike: { position: 'absolute', width: 48, height: 1.5, transform: [{ rotate: '-45deg' }] },
});
