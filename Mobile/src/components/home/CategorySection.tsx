import { Tag } from 'phosphor-react-native';
import { FlatList, StyleSheet, View } from 'react-native';

import { useRemote } from '../../hooks/useRemote';
import { getCategories } from '../../services/home';
import { GUTTER } from '../../theme/spacing';
import { useTheme } from '../../theme/theme';
import { openCategory, openExplore } from '../../utils/nav';
import { CategoryCard } from './CategoryCard';
import { RemoteSection } from './RemoteSection';
import { SectionHeader } from './SectionHeader';

export function CategorySection() {
  const { colors } = useTheme();
  const state = useRemote(getCategories);
  return (
    <View>
      <SectionHeader title="Shop by Category" onViewAll={openExplore} />
      <RemoteSection state={state} skeletonHeight={112} empty={{ icon: Tag, title: 'No categories yet' }}>
        {(cats) => (
          <View style={[styles.box, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <FlatList
              data={cats}
              keyExtractor={(c) => c.id}
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.list}
              ItemSeparatorComponent={() => <View style={{ width: 6 }} />}
              renderItem={({ item }) => <CategoryCard category={item} onPress={(c) => openCategory(c.name)} />}
            />
          </View>
        )}
      </RemoteSection>
    </View>
  );
}

const styles = StyleSheet.create({
  box: { marginHorizontal: GUTTER - 6, borderRadius: 26, borderWidth: StyleSheet.hairlineWidth * 2, paddingVertical: 10 },
  list: { paddingHorizontal: 10 },
});
