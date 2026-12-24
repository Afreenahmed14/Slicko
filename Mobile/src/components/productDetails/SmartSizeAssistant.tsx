import { MagicWand } from 'phosphor-react-native';
import { memo, useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { brand } from '../../theme/colors';
import { GUTTER } from '../../theme/spacing';
import { useTheme } from '../../theme/theme';
import type { SizeChart, SizeStock } from '../../types/productDetails';
import { PrimaryButton } from '../common/PrimaryButton';

type Fit = 'snug' | 'regular' | 'relaxed';
type Props = { chart: SizeChart; sizes: SizeStock[]; onPick: (size: string) => void };

/** Distance outside a [min,max] range, relative to the range width (0 = inside). */
const off = (v: number, [lo, hi]: [number, number]) => (v < lo ? lo - v : v > hi ? v - hi : 0) / Math.max(1, hi - lo);

export function recommendSize(chart: SizeChart, heightCm: number, weightKg: number, fit: Fit): { size: string; exact: boolean } | null {
  const rows = chart.rows.filter((r) => r.heightCm && r.weightKg);
  if (!rows.length) return null;
  let best = 0;
  let bestScore = Infinity;
  rows.forEach((r, i) => {
    const score = off(heightCm, r.heightCm!) + off(weightKg, r.weightKg!);
    if (score < bestScore) { bestScore = score; best = i; }
  });
  const shift = fit === 'snug' ? -1 : fit === 'relaxed' ? 1 : 0;
  const idx = Math.max(0, Math.min(rows.length - 1, best + shift));
  return { size: rows[idx].size, exact: bestScore === 0 };
}

export const SmartSizeAssistant = memo(function SmartSizeAssistant({ chart, sizes, onPick }: Props) {
  const { colors, typography } = useTheme();
  const [open, setOpen] = useState(false);
  const [h, setH] = useState('');
  const [w, setW] = useState('');
  const [fit, setFit] = useState<Fit>('regular');
  const [res, setRes] = useState<{ size: string; exact: boolean } | null | 'none'>(null);

  if (!chart.rows.some((r) => r.heightCm && r.weightKg)) return null; // nothing real to base a suggestion on
  const hn = Number(h);
  const wn = Number(w);
  const valid = hn >= 100 && hn <= 230 && wn >= 20 && wn <= 250;
  const suggested = res && res !== 'none' ? sizes.find((s) => s.size === res.size) : undefined;

  return (
    <View style={[styles.card, { backgroundColor: colors.surfaceMuted, borderColor: colors.border }]}>
      <Pressable onPress={() => setOpen((o) => !o)} accessibilityRole="button" accessibilityState={{ expanded: open }} style={styles.head}>
        <View style={[styles.icon, { backgroundColor: brand.orange + '22' }]}><MagicWand size={18} color={brand.orange} weight="duotone" /></View>
        <View style={{ flex: 1 }}>
          <Text style={[typography.heading, { fontSize: 15, color: colors.textPrimary }]}>Smart Size Assistant</Text>
          <Text style={{ color: colors.textSecondary, fontSize: 12.5 }}>Not sure? Get a suggestion from this product’s size chart.</Text>
        </View>
      </Pressable>
      {open ? (
        <View style={{ marginTop: 14 }}>
          <View style={styles.inputs}>
            <Field label="Height (cm)" value={h} onChange={setH} />
            <Field label="Weight (kg)" value={w} onChange={setW} />
          </View>
          <Text style={{ color: colors.textSecondary, fontSize: 12.5, fontWeight: '600', marginTop: 12 }}>Preferred fit</Text>
          <View style={styles.fits}>
            {(['snug', 'regular', 'relaxed'] as Fit[]).map((f) => (
              <Pressable key={f} onPress={() => setFit(f)} accessibilityRole="radio" accessibilityState={{ selected: fit === f }} style={[styles.fit, { borderColor: fit === f ? brand.orange : colors.border, backgroundColor: fit === f ? brand.orange + '1F' : colors.surface }]}>
                <Text style={{ color: fit === f ? brand.orange : colors.textPrimary, fontWeight: '700', textTransform: 'capitalize', fontSize: 13 }}>{f}</Text>
              </Pressable>
            ))}
          </View>
          <PrimaryButton label="Suggest my size" disabled={!valid} onPress={() => setRes(recommendSize(chart, hn, wn, fit) ?? 'none')} style={{ marginTop: 14, height: 46 }} />
          {res === 'none' ? <Text style={{ color: colors.textSecondary, marginTop: 10 }}>We couldn’t match your measurements to this chart.</Text> : null}
          {res && res !== 'none' ? (
            <View style={[styles.result, { backgroundColor: colors.surface, borderColor: brand.orange + '66' }]}>
              <Text style={{ color: colors.textSecondary, fontSize: 12.5 }}>Suggested size{res.exact ? '' : ' (closest match)'}</Text>
              <Text style={{ color: brand.orange, fontSize: 30, fontWeight: '800' }}>{res.size}</Text>
              {suggested && suggested.stock <= 0 ? <Text style={{ color: colors.accent, fontSize: 13, fontWeight: '600' }}>This size is currently sold out.</Text> : null}
              {suggested && suggested.stock > 0 ? (
                <Pressable onPress={() => onPick(res.size)} accessibilityRole="button" style={{ marginTop: 6 }}><Text style={{ color: colors.accent, fontWeight: '800' }}>Select size {res.size}</Text></Pressable>
              ) : null}
              <Text style={{ color: colors.textMuted, fontSize: 11.5, marginTop: 8 }}>This is a recommendation based on the size chart, not a guaranteed fit. Check the size guide if you’re between sizes.</Text>
            </View>
          ) : null}
        </View>
      ) : null}
    </View>
  );
});

function Field({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  const { colors } = useTheme();
  return (
    <View style={{ flex: 1 }}>
      <Text style={{ color: colors.textSecondary, fontSize: 12.5, fontWeight: '600', marginBottom: 6 }}>{label}</Text>
      <TextInput value={value} onChangeText={(t) => onChange(t.replace(/[^0-9.]/g, '').slice(0, 5))} keyboardType="decimal-pad" accessibilityLabel={label} placeholderTextColor={colors.textMuted} style={[styles.input, { color: colors.textPrimary, backgroundColor: colors.surface, borderColor: colors.border }]} />
    </View>
  );
}
const styles = StyleSheet.create({
  card: { marginHorizontal: GUTTER, marginTop: 18, borderRadius: 20, padding: 14, borderWidth: StyleSheet.hairlineWidth * 2 },
  head: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  icon: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  inputs: { flexDirection: 'row', gap: 12 },
  input: { height: 46, borderRadius: 14, borderWidth: 1, paddingHorizontal: 14, fontSize: 16 },
  fits: { flexDirection: 'row', gap: 8, marginTop: 8 },
  fit: { flex: 1, height: 40, borderRadius: 12, borderWidth: 1.5, alignItems: 'center', justifyContent: 'center' },
  result: { marginTop: 14, padding: 14, borderRadius: 16, borderWidth: 1.5, alignItems: 'flex-start' },
});
