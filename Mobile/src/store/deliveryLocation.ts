/**
 * Delivery location state — two deliberately separate things:
 *
 *  • `device`  what the phone's GPS says right now (detected, never persisted, can be wrong/stale).
 *  • `manual`  what the CUSTOMER chose (a saved address or a PIN) — persisted.
 *
 * `mode` decides which one is "Delivering to": 'auto' follows the GPS, 'manual' uses the saved choice.
 * Nothing here is hardcoded: until a real location is known the UI says "Select delivery location".
 */
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Location from 'expo-location';
import { AppState, Linking, Platform } from 'react-native';

import { Coords, geocodePin, reverseGeocodePlace } from '../services/geocode';
import { Place } from '../utils/place';
import { createStore } from './createStore';

export type DeviceStatus = 'idle' | 'locating' | 'ready' | 'denied' | 'blocked' | 'services_off' | 'error';
export type ManualSource = 'address' | 'pin';
export type Manual = { place: Place; source: ManualSource; addressId?: string };

type State = {
  hydrated: boolean;
  mode: 'auto' | 'manual';
  manual: Manual | null;
  device: { status: DeviceStatus; coords: Coords | null; place: Place | null; updatedAt: number };
};

const KEY = 'slicko.deliveryLocation.v2';
const LEGACY_PIN_KEY = 'slicko.deliveryPin';
const PROMPTED_KEY = 'slicko.locationPrompted';
const STALE_MS = 10 * 60 * 1000;

export const deliveryStore = createStore<State>({
  hydrated: false,
  mode: 'auto',
  manual: null,
  device: { status: 'idle', coords: null, place: null, updatedAt: 0 },
});

const persist = () => {
  const { mode, manual } = deliveryStore.get();
  AsyncStorage.setItem(KEY, JSON.stringify({ mode, manual })).catch(() => {
    /* non-fatal: kept in memory for this session */
  });
};

// ── hydrate (also migrates the old PIN-only value) ───────────────────────────
(async () => {
  try {
    const raw = await AsyncStorage.getItem(KEY);
    if (raw) {
      const v = JSON.parse(raw) as { mode?: 'auto' | 'manual'; manual?: Manual | null };
      deliveryStore.set({ mode: v.manual ? v.mode ?? 'manual' : 'auto', manual: v.manual ?? null });
    } else {
      const pin = await AsyncStorage.getItem(LEGACY_PIN_KEY);
      if (pin) deliveryStore.set({ mode: 'manual', manual: { source: 'pin', place: { locality: '', city: '', state: '', pincode: pin } } });
    }
  } catch {
    /* start clean */
  }
  deliveryStore.set({ hydrated: true });
})();

const withTimeout = <T,>(p: Promise<T>, ms: number) =>
  new Promise<T>((resolve, reject) => {
    const t = setTimeout(() => reject(new Error('TIMEOUT')), ms);
    p.then((v) => (clearTimeout(t), resolve(v)), (e) => (clearTimeout(t), reject(e)));
  });

let inflight: Promise<void> | null = null;

/**
 * Reads the phone's location: services on? → permission (asks only when `prompt` and the OS allows)
 * → GPS fix (falls back to last known) → reverse geocode to locality + city.
 */
export function refreshDeviceLocation({ prompt = false }: { prompt?: boolean } = {}): Promise<void> {
  if (inflight) return inflight;
  const setDevice = (d: Partial<State['device']>) => deliveryStore.set((s) => ({ device: { ...s.device, ...d } }));
  inflight = (async () => {
    setDevice({ status: 'locating' });
    try {
      if (Platform.OS !== 'web' && !(await Location.hasServicesEnabledAsync())) return setDevice({ status: 'services_off' });

      let perm = await Location.getForegroundPermissionsAsync();
      if (!perm.granted && prompt && perm.canAskAgain) {
        AsyncStorage.setItem(PROMPTED_KEY, '1').catch(() => {});
        perm = await Location.requestForegroundPermissionsAsync();
      }
      if (!perm.granted) return setDevice({ status: perm.canAskAgain ? 'denied' : 'blocked' });

      const pos =
        (await withTimeout(Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced }), 15000).catch(() => null)) ??
        (await Location.getLastKnownPositionAsync());
      if (!pos) return setDevice({ status: 'error' });

      const coords = { latitude: pos.coords.latitude, longitude: pos.coords.longitude };
      try {
        const place = await reverseGeocodePlace(coords);
        setDevice({ status: 'ready', coords, place, updatedAt: Date.now() });
      } catch {
        setDevice({ status: 'error', coords, place: null }); // GPS worked, address lookup didn't: say so, don't show coordinates
      }
    } catch {
      setDevice({ status: 'error' });
    }
  })().finally(() => {
    inflight = null;
  });
  return inflight;
}

/** Called when the header mounts and when the app returns to the foreground. Asks for permission at most once. */
export async function ensureDeviceLocation(): Promise<void> {
  const s = deliveryStore.get();
  if (!s.hydrated || s.mode !== 'auto' || s.device.status === 'locating') return;
  const fresh = s.device.status === 'ready' && Date.now() - s.device.updatedAt < STALE_MS;
  if (fresh) return;
  const prompted = (await AsyncStorage.getItem(PROMPTED_KEY).catch(() => null)) === '1';
  await refreshDeviceLocation({ prompt: !prompted });
}

export const locationActions = {
  refresh: () => refreshDeviceLocation({ prompt: true }),
  /** "Use current location": follow the GPS (asks for permission if it still can). */
  async useCurrent() {
    deliveryStore.set({ mode: 'auto' });
    persist();
    await refreshDeviceLocation({ prompt: true });
  },
  setFromAddress(addr: { id: string; street: string; city: string; state: string; pincode: string }) {
    deliveryStore.set({ mode: 'manual', manual: { source: 'address', addressId: addr.id, place: { locality: addr.street, city: addr.city, state: addr.state, pincode: addr.pincode } } });
    persist();
  },
  /** Saves the PIN immediately, then enriches it with locality/city if the platform geocoder can resolve it. */
  async setFromPin(pin: string) {
    deliveryStore.set({ mode: 'manual', manual: { source: 'pin', place: { locality: '', city: '', state: '', pincode: pin } } });
    persist();
    const place = await geocodePin(pin);
    const cur = deliveryStore.get().manual;
    if (place && cur?.source === 'pin' && cur.place.pincode === pin) {
      deliveryStore.set({ manual: { source: 'pin', place } });
      persist();
    }
  },
  openSettings: () => Linking.openSettings().catch(() => {}),
};

// Re-check when the customer comes back (they may have just changed permission / turned GPS on).
AppState.addEventListener('change', (st) => {
  if (st !== 'active') return;
  const { device } = deliveryStore.get();
  if (device.status === 'denied' || device.status === 'blocked' || device.status === 'services_off' || device.status === 'error') refreshDeviceLocation({ prompt: false });
  else ensureDeviceLocation();
});
