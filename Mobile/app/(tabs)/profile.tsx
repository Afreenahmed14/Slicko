import { User } from 'phosphor-react-native';

import { TabPlaceholder } from '../../src/screens/TabPlaceholder';

export default function ProfileScreen() {
  return <TabPlaceholder icon={User} title="Profile" message="Account, orders and rewards will live here. Built in a later stage." />;
}
