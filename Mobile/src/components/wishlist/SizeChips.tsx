import { StyleSheet, Text, View } from 'react-native';

import type { SizeStock } from '../../types/productDetails';
import { usePalette } from '../profile/usePalette';
import { PressableScale } from '../common/PressableScale';

/** Size picker: selected = accent outline + tint, sold out = struck-through and disabled. */
export function SizeChips({ sizes, value, onChange }: { sizes: SizeStock[]; value: string | null; onChange: (s: string) => void }) {
  const s = usePalette();
  return (
    <View style={styles.wrap}>
      {sizes.map((z) => {
        const on = value === z.size;
        const ok = z.stock > 0;
        return (
          <View key={z.size} style={{ alignItems: 'center' }}>
            <PressableScale
              disabled={!ok}
              onPress={() => onChange(z.size)}
              accessibilityRole="radio"
              accessibilityState={{ selected: on, disabled: !ok }}
              accessibilityLabel={`Size ${z.size}${ok ? '' : ', out of stock'}`}
              style={[styles.chip, { borderColor: on ? s.accent : s.border, backgroundColor: on ? s.iconTint : s.card, opacity: ok ? 1 : 0.45 }]}
            >
              <Text style={{ color: on ? s.accent : s.textPrimary, fontWeight: '800', fontSize: 15, textDecorationLine: ok ? 'none' : 'line-through' }}>{z.size}</Text>
            </PressableScale>
            {ok && z.stock <= 3 ? <Text style={styles.left}>{z.stock} left</Text> : null}
          </View>
        );
      })}
    </View>
  );
}
const styles = StyleSheet.create({
  wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  chip: { minWidth: 58, height: 52, paddingHorizontal: 14, borderRadius: 16, borderWidth: 1.5, alignItems: 'center', justifyContent: 'center' },
  left: { color: '#FF5A00', fontSize: 11, fontWeight: '700', marginTop: 4 },
});
