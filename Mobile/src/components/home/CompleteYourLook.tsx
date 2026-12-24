import { Alert, FlatList, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Handbag, Hoodie, Sneaker, Watch, X, TShirt } from 'phosphor-react-native';
import type { Icon } from 'phosphor-react-native';
import { useMemo, useState } from 'react';

import { useRemote } from '../../hooks/useRemote';
import { getLookCatalog } from '../../services/home';
import { cartActions } from '../../hooks/useCart';
import { saveLook } from '../../store/cartLooks';
import { GUTTER } from '../../theme/spacing';
import { elevation, useTheme } from '../../theme/theme';
import type { Product } from '../../types/home';
import { formatPrice } from '../../utils/format';
import { PressableScale } from '../common/PressableScale';
import { ArtImage } from './ArtImage';
import { RemoteSection } from './RemoteSection';
import { SectionHeader } from './SectionHeader';

type Slot = NonNullable<Product['slot']>;
const SLOTS: { id: Slot; label: string; icon: Icon }[] = [
  { id: 'clothing', label: 'Clothing', icon: Hoodie },
  { id: 'footwear', label: 'Footwear', icon: Sneaker },
  { id: 'bags', label: 'Bags', icon: Handbag },
  { id: 'accessories', label: 'Accessories', icon: Watch },
];

/** Mix & Match studio: one item per slot, live total, save look, add all to bag. */
export function CompleteYourLook() {
  const theme = useTheme();
  const { colors } = theme;
  const state = useRemote(getLookCatalog);
  const [slot, setSlot] = useState<Slot>('clothing');
  const [picked, setPicked] = useState<Partial<Record<Slot, Product>>>({});

  const chosen = Object.values(picked) as Product[];
  const total = chosen.reduce((s, p) => s + p.price, 0);
  const missing = SLOTS.filter((s) => !picked[s.id]).map((s) => s.label.toLowerCase());

  const toggle = (p: Product) => setPicked((cur) => ({ ...cur, [p.slot!]: cur[p.slot!]?.id === p.id ? undefined : p }));
  const remove = (s: Slot) => setPicked((cur) => ({ ...cur, [s]: undefined }));
  const act = async (kind: 'save' | 'bag') => {
    if (!chosen.length) return Alert.alert('Pick something first', 'Select at least one item to build your look.');
    const ids = chosen.map((c) => c.id);
    if (kind === 'save') {
      saveLook(ids, total);
      Alert.alert('Look saved', `${chosen.length} items · ${formatPrice(total)}`);
    } else {
      // Goes through the cart service (real API, or the labelled dev mock). One at a time so each
      // response (the full, backend-calculated cart) builds on the previous one.
      let added = 0;
      for (const p of chosen) {
        const ok = await cartActions.add({ productId: p.id, quantity: 1, snapshot: { name: p.name, price: p.price, currency: p.currency, imageUrl: p.imageUrl, imageKey: p.imageKey } });
        if (ok) added++;
      }
      if (added === chosen.length) Alert.alert('Added to bag', `${added} ${added === 1 ? 'item' : 'items'} added.`);
      else Alert.alert('Couldn’t add everything', `${added} of ${chosen.length} items were added. Please try again.`);
    }
  };

  const catalog = state.data ?? [];
  const options = useMemo(() => catalog.filter((p) => p.slot === slot), [catalog, slot]);

  return (
    <View>
      <SectionHeader title="Complete Your Look" icon={TShirt} />
      <RemoteSection state={state} skeletonHeight={300} empty={{ icon: TShirt, title: 'Mix & Match opens soon' }}>
        {() => (
          <View style={[styles.studio, elevation(theme, 1), { backgroundColor: colors.card, borderColor: colors.border }]}>
            <View style={styles.tabs}>
              {SLOTS.map((s) => {
                const on = s.id === slot;
                const filled = !!picked[s.id];
                return (
                  <PressableScale key={s.id} onPress={() => setSlot(s.id)} accessibilityRole="tab" accessibilityState={{ selected: on }} accessibilityLabel={`${s.label}${filled ? ', selected' : ''}`} style={[styles.tab, { backgroundColor: on ? colors.accent : colors.surfaceMuted }]}>
                    <s.icon size={18} weight={on ? 'fill' : 'regular'} color={on ? colors.onAccent : colors.textPrimary} />
                    <Text style={{ fontSize: 11, fontWeight: '700', color: on ? colors.onAccent : colors.textPrimary }}>{s.label}</Text>
                    {filled ? <View style={[styles.dot, { backgroundColor: colors.highlight }]} /> : null}
                  </PressableScale>
                );
              })}
            </View>

            <FlatList
              data={options}
              horizontal
              keyExtractor={(p) => p.id}
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={{ gap: 10, paddingVertical: 12 }}
              ListEmptyComponent={<Text style={{ color: colors.textMuted }}>Nothing in this category yet.</Text>}
              renderItem={({ item }) => {
                const on = picked[slot]?.id === item.id;
                return (
                  <PressableScale onPress={() => toggle(item)} accessibilityRole="button" accessibilityState={{ selected: on }} accessibilityLabel={`${on ? 'Remove' : 'Add'} ${item.name}, ${formatPrice(item.price)}`} style={[styles.opt, { borderColor: on ? colors.accent : colors.border, borderWidth: on ? 2 : 1 }]}>
                    <ArtImage image={item} style={styles.optImg} iconSize={22} studio />
                    <Text numberOfLines={1} style={[styles.optName, { color: colors.textSecondary }]}>{item.name}</Text>
                    <Text style={[styles.optPrice, { color: colors.textPrimary }]}>{formatPrice(item.price, item.currency)}</Text>
                  </PressableScale>
                );
              }}
            />

            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
              {chosen.map((p) => (
                <View key={p.id} style={[styles.chip, { backgroundColor: colors.surfaceMuted }]}>
                  <Text numberOfLines={1} style={{ color: colors.textPrimary, fontSize: 12, fontWeight: '600', maxWidth: 110 }}>{p.name}</Text>
                  <PressableScale onPress={() => remove(p.slot!)} accessibilityRole="button" accessibilityLabel={`Remove ${p.name}`} hitSlop={8}><X size={14} weight="bold" color={colors.textSecondary} /></PressableScale>
                </View>
              ))}
            </ScrollView>
            {missing.length && chosen.length ? <Text style={[styles.hint, { color: colors.textSecondary }]}>Pairs well with: add {missing.slice(0, 2).join(' & ')}</Text> : null}

            <View style={styles.footer}>
              <View>
                <Text style={{ color: colors.textSecondary, fontSize: 12 }}>Look total</Text>
                <Text style={{ color: colors.textPrimary, fontSize: 22, fontWeight: '800' }}>{formatPrice(total)}</Text>
              </View>
              <View style={styles.actions}>
                <PressableScale onPress={() => act('save')} accessibilityRole="button" style={[styles.btn, { borderColor: colors.accent, borderWidth: 1.5 }]}><Text style={{ color: colors.accent, fontWeight: '700' }}>Save</Text></PressableScale>
                <PressableScale onPress={() => act('bag')} accessibilityRole="button" style={[styles.btn, { backgroundColor: colors.accent }]}><Text style={{ color: colors.onAccent, fontWeight: '700' }}>Add to Bag</Text></PressableScale>
              </View>
            </View>
          </View>
        )}
      </RemoteSection>
    </View>
  );
}

const styles = StyleSheet.create({
  studio: { marginHorizontal: GUTTER, borderRadius: 26, borderWidth: StyleSheet.hairlineWidth * 2, padding: 14 },
  tabs: { flexDirection: 'row', gap: 6 },
  tab: { flex: 1, height: 52, borderRadius: 16, alignItems: 'center', justifyContent: 'center', gap: 2 },
  dot: { position: 'absolute', top: 6, right: 8, width: 7, height: 7, borderRadius: 4 },
  opt: { width: 104, borderRadius: 16, padding: 4 },
  optImg: { width: '100%', aspectRatio: 1, borderRadius: 12 },
  optName: { fontSize: 11.5, marginTop: 6, paddingHorizontal: 4 },
  optPrice: { fontSize: 13, fontWeight: '800', paddingHorizontal: 4, paddingBottom: 4 },
  chip: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 12, height: 32, borderRadius: 16 },
  hint: { fontSize: 12, marginTop: 8 },
  footer: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 14 },
  actions: { flexDirection: 'row', gap: 8 },
  btn: { height: 44, paddingHorizontal: 18, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
});
