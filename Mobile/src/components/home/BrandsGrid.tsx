import { Storefront } from 'phosphor-react-native';
import { useState } from 'react';
import { Image, StyleSheet, Text, useWindowDimensions, View } from 'react-native';

import { useRemote } from '../../hooks/useRemote';
import { getBrands } from '../../services/home';
import type { Brand } from '../../types/home';
import { GUTTER } from '../../theme/spacing';
import { useTheme } from '../../theme/theme';
import { openCollection } from '../../utils/nav';
import { PressableScale } from '../common/PressableScale';
import { RemoteSection } from './RemoteSection';
import { SectionHeader } from './SectionHeader';

/** Shows the brand name if the logo is missing or fails to load. */
function BrandLogo({ brand, color }: { brand: Brand; color: string }) {
  const [failed, setFailed] = useState(false);
  if (!brand.logoUrl || failed) return <Text numberOfLines={2} style={{ color, fontWeight: '700', textAlign: 'center' }}>{brand.name}</Text>;
  return <Image source={{ uri: brand.logoUrl }} resizeMode="contain" style={styles.logo} accessibilityLabel={brand.name} onError={() => setFailed(true)} />;
}

/** Authorised brands from the backend only (no invented brand names). */
export function BrandsGrid() {
  const { colors } = useTheme();
  const state = useRemote(getBrands);
  const { width } = useWindowDimensions();
  const w = Math.floor((width - GUTTER * 2 - 20) / 3);
  return (
    <View>
      <SectionHeader title="Shop by Brands" icon={Storefront} />
      <RemoteSection state={state} skeletonHeight={w} empty={{ icon: Storefront, title: 'Brands coming soon', message: 'Authorised brands will appear here.' }}>
        {(brands) => (
          <View>
            <View style={styles.grid}>
              {brands.slice(0, 9).map((b) => (
                <PressableScale key={b.id} onPress={() => openCollection(`brand-${b.id}`, b.name)} accessibilityRole="button" accessibilityLabel={b.name} style={[styles.tile, { width: w, height: w * 0.62, backgroundColor: colors.surface, borderColor: colors.border }]}>
                  <BrandLogo key={b.logoUrl} brand={b} color={colors.textPrimary} />
                </PressableScale>
              ))}
            </View>
            <PressableScale onPress={() => openCollection('brands', 'All Brands')} accessibilityRole="button" style={[styles.cta, { borderColor: colors.accent }]}>
              <Text style={{ color: colors.accent, fontWeight: '700', fontSize: 14 }}>Explore All Brands</Text>
            </PressableScale>
          </View>
        )}
      </RemoteSection>
    </View>
  );
}

const styles = StyleSheet.create({
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, paddingHorizontal: GUTTER },
  tile: { borderRadius: 16, borderWidth: StyleSheet.hairlineWidth * 2, alignItems: 'center', justifyContent: 'center', padding: 14 },
  logo: { width: '100%', height: '100%' },
  cta: { alignSelf: 'center', marginTop: 16, paddingHorizontal: 24, height: 44, borderRadius: 22, borderWidth: 1.5, alignItems: 'center', justifyContent: 'center' },
});
