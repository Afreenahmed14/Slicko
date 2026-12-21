import { Tag } from 'phosphor-react-native';
import { View } from 'react-native';

import { useRemote } from '../../hooks/useRemote';
import { getOffer } from '../../services/home';
import { openCollection } from '../../utils/nav';
import { BannerCard } from './BannerCard';
import { RemoteSection } from './RemoteSection';
import { SectionHeader } from './SectionHeader';

/** Backend-controlled offer. Hidden entirely when there is no active offer. */
export function OffersBanner() {
  const state = useRemote(getOffer);
  if (state.status === 'success' && !state.data) return null;
  return (
    <View>
      <SectionHeader title="Offers & Exclusive Deals" icon={Tag} />
      <RemoteSection state={state} skeletonHeight={190}>
        {(o) => (o ? <BannerCard banner={o} tint="pink" aspect={0.56} onPress={() => openCollection(o.collection, o.title)} /> : null)}
      </RemoteSection>
    </View>
  );
}
