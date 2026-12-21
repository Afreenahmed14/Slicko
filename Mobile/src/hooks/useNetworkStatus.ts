import NetInfo from '@react-native-community/netinfo';
import { useEffect, useState } from 'react';

/** `true` only when the device reports it is definitely offline. */
export function useIsOffline(): boolean {
  const [offline, setOffline] = useState(false);
  useEffect(() => NetInfo.addEventListener((s) => setOffline(s.isConnected === false)), []);
  return offline;
}
