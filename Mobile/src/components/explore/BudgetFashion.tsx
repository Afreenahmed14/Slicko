import { LinearGradient } from 'expo-linear-gradient';
import { ArrowRight, CurrencyInr } from 'phosphor-react-native';
import { FlatList, Platform, StyleSheet, Text, View } from 'react-native';

import { useRemote } from '../../hooks/useRemote';
import { getBudgetCollections } from '../../services/explore';
import { brand } from '../../theme/colors';
import { GUTTER } from '../../theme/spacing';
import { openCollection } from '../../utils/nav';
import { PressableScale } from '../common/PressableScale';
import { RemoteSection } from '../home/RemoteSection';
import { SectionHeader } from '../home/SectionHeader';
import { OverlayCard } from './OverlayCard';

const serif = Platform.select({ ios: 'Georgia', android: 'serif', default: 'Georgia, serif' });

export function BudgetFashion() {
  const state = useRemote(getBudgetCollections);
  return (
    <View>
      <SectionHeader title="Budget Fashion" icon={CurrencyInr} />
      <LinearGradient colors={[brand.pink, brand.gradientPink, brand.orange]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.promo}>
        <Text style={styles.eyebrow}>STYLE WITHOUT THE SPLURGE</Text>
        <Text style={[styles.big, { fontFamily: serif }]}>Under ₹999</Text>
        <PressableScale onPress={() => openCollection('under-999', 'Under ₹999')} accessibilityRole="button" accessibilityLabel="Shop everything under 999 rupees" style={styles.cta}>
          <Text style={styles.ctaText}>Shop Now</Text>
          <ArrowRight size={16} weight="bold" color={brand.pink} />
        </PressableScale>
      </LinearGradient>
      <RemoteSection state={state} skeletonHeight={130} empty={{ icon: CurrencyInr, title: 'No budget collections yet' }}>
        {(tiles) => (
          <FlatList style={{ marginTop: 12 }} data={tiles} horizontal keyExtractor={(t) => t.id} showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: GUTTER }} ItemSeparatorComponent={() => <View style={{ width: 10 }} />} renderItem={({ item }) => <OverlayCard tile={item} width={130} height={130} icon={CurrencyInr} onPress={() => openCollection(`under-999-${item.id}`, item.name)} />} />
        )}
      </RemoteSection>
    </View>
  );
}

const styles = StyleSheet.create({
  promo: { marginHorizontal: GUTTER, borderRadius: 26, padding: 22 },
  eyebrow: { color: 'rgba(255,255,255,0.9)', fontSize: 11, fontWeight: '800', letterSpacing: 1.6 },
  big: { color: '#fff', fontSize: 40, lineHeight: 46, fontWeight: '700', marginTop: 4 },
  cta: { flexDirection: 'row', alignItems: 'center', gap: 8, alignSelf: 'flex-start', backgroundColor: '#fff', height: 40, paddingHorizontal: 18, borderRadius: 20, marginTop: 12 },
  ctaText: { color: brand.pink, fontWeight: '800', fontSize: 14 },
});
