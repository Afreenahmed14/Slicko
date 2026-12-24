import { router } from 'expo-router';
import { MagicWand } from 'phosphor-react-native';
import { StyleSheet, Text, View } from 'react-native';

import { getRecommendations } from '../../services/home';
import { GUTTER } from '../../theme/spacing';
import { useTheme } from '../../theme/theme';
import { openCollection } from '../../utils/nav';
import { PrimaryButton } from '../common/PrimaryButton';
import { ProductRail } from '../home/ProductRail';
import { TrolleyArt } from './TrolleyArt';

/** Empty bag: trolley illustration, friendly copy, a way back to shopping, and recommendations. */
export function EmptyCart() {
  const { colors, typography } = useTheme();
  return (
    <View>
      <View style={styles.hero}>
        <View accessibilityLabel="Empty shopping trolley" accessibilityRole="image">
          <TrolleyArt size={190} />
        </View>
        <Text style={[typography.title, { color: colors.textPrimary, marginTop: 18, textAlign: 'center' }]}>Your bag is waiting!</Text>
        <Text style={[typography.body, { color: colors.textSecondary, marginTop: 8, textAlign: 'center' }]}>Fill it with pieces you love and they’ll be here when you’re ready.</Text>
        <PrimaryButton label="Explore Products" onPress={() => router.navigate('/explore')} style={{ marginTop: 20, alignSelf: 'center', minWidth: 200 }} />
      </View>
      <View style={{ marginTop: 28 }}>
        <ProductRail title="Recommended for You" icon={MagicWand} fetcher={getRecommendations} onViewAll={() => openCollection('recommended', 'Picked for You')} emptyTitle="Recommendations appear as you browse" />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({ hero: { alignItems: 'center', paddingHorizontal: GUTTER + 12, paddingTop: 12 } });
