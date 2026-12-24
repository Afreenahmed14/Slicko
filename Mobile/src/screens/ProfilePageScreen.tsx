import { useLocalSearchParams } from 'expo-router';
import { Hourglass } from 'phosphor-react-native';
import { View } from 'react-native';

import { EmptyState } from '../components/common/EmptyState';
import { SubScreen } from '../components/common/SubScreen';
import { PROFILE_MENU } from '../constants/profileMenu';

/** Titles for the boxes that are not menu rows. */
const EXTRA: Record<string, string> = { orders: 'My Orders', 'slicko-balance': 'SLICKO Balance', offers: 'Coupons & Offers' };
const titleFor = (slug: string) => EXTRA[slug] ?? PROFILE_MENU.flatMap((g) => g.items).find((i) => i.slug === slug)?.label ?? 'Profile';

/**
 * TEMPORARY: every Profile page that has not been built yet opens here (like SectionPlaceholder on Home).
 * A page gets its own file in app/profile/ when it is built, and that file takes over from this one.
 */
export default function ProfilePageScreen() {
  const { slug } = useLocalSearchParams<{ slug: string }>();
  return (
    <SubScreen title={titleFor(slug ?? '')}>
      <View style={{ flex: 1, justifyContent: 'center', paddingBottom: 80 }}>
        <EmptyState icon={Hourglass} title={titleFor(slug ?? '')} message="This page is built in a later step." />
      </View>
    </SubScreen>
  );
}
