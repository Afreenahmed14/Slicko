import { Heart } from 'phosphor-react-native';

import { TabPlaceholder } from '../../src/screens/TabPlaceholder';

export default function WishlistScreen() {
  return <TabPlaceholder icon={Heart} title="Wishlist" message="Items you save will appear here. Wishlist is built in a later stage." />;
}
