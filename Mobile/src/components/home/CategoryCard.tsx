import { Handbag, TShirt, Watch, Baby, Sneaker, Drop, User } from 'phosphor-react-native';
import { memo } from 'react';
import { StyleSheet, Text } from 'react-native';

import { useTheme } from '../../theme/theme';
import type { Category } from '../../types/home';
import { PressableScale } from '../common/PressableScale';
import { ArtImage } from './ArtImage';

const ICONS: Record<string, typeof User> = { women: TShirt, men: User, kids: Baby, watches: Watch, footwear: Sneaker, bags: Handbag, beauty: Drop };

export const CATEGORY_TILE = 68;

export const CategoryCard = memo(function CategoryCard({ category, onPress }: { category: Category; onPress: (c: Category) => void }) {
  const { colors } = useTheme();
  return (
    <PressableScale onPress={() => onPress(category)} accessibilityRole="button" accessibilityLabel={`Shop ${category.name}`} style={styles.wrap}>
      <ArtImage image={category} icon={ICONS[category.id] ?? TShirt} iconSize={26} style={styles.img} />
      <Text numberOfLines={1} style={[styles.label, { color: colors.textPrimary }]}>
        {category.name}
      </Text>
    </PressableScale>
  );
});

const styles = StyleSheet.create({
  wrap: { width: CATEGORY_TILE + 8, alignItems: 'center' },
  img: { width: CATEGORY_TILE, height: CATEGORY_TILE + 4, borderRadius: 18 },
  label: { marginTop: 7, fontSize: 12.5, fontWeight: '600' },
});
