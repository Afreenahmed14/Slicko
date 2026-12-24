import { Alert, FlatList, StyleSheet, Text, View } from 'react-native';
import { Camera } from 'phosphor-react-native';
import { router } from 'expo-router';

import { useRemote } from '../../hooks/useRemote';
import { getReviews } from '../../services/home';
import { GUTTER } from '../../theme/spacing';
import { useTheme } from '../../theme/theme';
import { PressableScale } from '../common/PressableScale';
import { ArtImage } from './ArtImage';
import { RemoteSection } from './RemoteSection';
import { SectionHeader } from './SectionHeader';

const shareLook = () =>
  Alert.alert('Share your look', 'Photo uploads are open to verified customers. Sign in with an account that has a delivered order to post your look.');

/** Real customer content only — never fabricated. Empty until the backend returns approved reviews. */
export function ReviewsGallery() {
  const { colors } = useTheme();
  const state = useRemote(getReviews);
  return (
    <View>
      <SectionHeader title="Customer Reviews" icon={Camera} />
      <RemoteSection state={state} skeletonHeight={200} empty={{ icon: Camera, title: 'Be the first to share your look', message: 'Verified customers can post outfit photos with their reviews.', actionLabel: 'Share your look', onAction: shareLook }}>
        {(reviews) => (
          <FlatList
            data={reviews}
            keyExtractor={(r) => r.id}
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ paddingHorizontal: GUTTER }}
            ItemSeparatorComponent={() => <View style={{ width: 10 }} />}
            ListFooterComponent={
              <PressableScale onPress={shareLook} accessibilityRole="button" style={[styles.add, { borderColor: colors.accent }]}>
                <Camera size={26} color={colors.accent} />
                <Text style={{ color: colors.accent, fontWeight: '700', fontSize: 12, marginTop: 6 }}>Share your look</Text>
              </PressableScale>
            }
            renderItem={({ item }) => (
              <PressableScale onPress={() => router.push({ pathname: '/product/[id]', params: { id: item.productId } })} accessibilityRole="button" accessibilityLabel={`${item.customerName} reviewed ${item.productName}`} style={styles.tile}>
                <ArtImage image={item} style={StyleSheet.absoluteFill} icon={Camera} />
                <View style={styles.cap}>
                  <Text numberOfLines={1} style={styles.name}>{item.customerName}</Text>
                  <Text numberOfLines={1} style={styles.tag}>{item.productName}</Text>
                </View>
              </PressableScale>
            )}
          />
        )}
      </RemoteSection>
    </View>
  );
}

const styles = StyleSheet.create({
  tile: { width: 150, height: 200, borderRadius: 20, overflow: 'hidden' },
  cap: { position: 'absolute', left: 0, right: 0, bottom: 0, padding: 10, backgroundColor: 'rgba(8,15,43,0.55)' },
  name: { color: '#fff', fontWeight: '700', fontSize: 13 },
  tag: { color: 'rgba(255,255,255,0.85)', fontSize: 11 },
  add: { width: 120, height: 200, borderRadius: 20, borderWidth: 1.5, borderStyle: 'dashed', marginLeft: 10, alignItems: 'center', justifyContent: 'center' },
});
