import { Sparkle } from 'phosphor-react-native';

import { useRemote } from '../../hooks/useRemote';
import { getExclusiveBanner } from '../../services/home';
import { openExplore } from '../../utils/nav';
import { BannerCard } from './BannerCard';
import { RemoteSection } from './RemoteSection';

export function ExclusiveCollections() {
  const state = useRemote(getExclusiveBanner);
  return (
    <RemoteSection state={state} skeletonHeight={170} isEmpty={(d) => !d} empty={{ icon: Sparkle, title: 'No collections right now' }}>
      {(b) => <BannerCard banner={b} onPress={openExplore} />}
    </RemoteSection>
  );
}
