/**
 * Device-side location helpers for the optional "Select on map" flow. Uses the platform
 * geocoder through expo-location — no coordinates or addresses are ever invented: whatever
 * the geocoder doesn't return is left blank for the customer to fill in.
 */
import * as Location from 'expo-location';

import { Place, placeFromGeocode } from '../utils/place';

export type Coords = { latitude: number; longitude: number };
export type GeocodedFields = { houseNo: string; street: string; landmark: string; city: string; state: string; pincode: string };

export async function getCurrentCoords(): Promise<Coords> {
  const perm = await Location.requestForegroundPermissionsAsync();
  if (perm.status !== 'granted') throw new Error('PERMISSION_DENIED');
  const pos = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
  return { latitude: pos.coords.latitude, longitude: pos.coords.longitude };
}

export async function reverseGeocode({ latitude, longitude }: Coords): Promise<GeocodedFields> {
  const [r] = await Location.reverseGeocodeAsync({ latitude, longitude });
  if (!r) throw new Error('NO_RESULT');
  const uniq = (xs: (string | null | undefined)[]) => [...new Set(xs.map((x) => x?.trim()).filter((x): x is string => !!x))];
  return {
    houseNo: r.streetNumber?.trim() ?? '',
    street: uniq([r.name !== r.streetNumber ? r.name : null, r.street, r.district]).join(', '),
    landmark: '',
    city: (r.city ?? r.subregion ?? '').trim(),
    state: (r.region ?? '').trim(),
    pincode: (r.postalCode ?? '').replace(/\D/g, '').slice(0, 6),
  };
}

/** Locality + city (+ state, PIN) for a coordinate, via the platform geocoder. Throws when nothing is found. */
export async function reverseGeocodePlace({ latitude, longitude }: Coords): Promise<Place> {
  const [r] = await Location.reverseGeocodeAsync({ latitude, longitude });
  if (!r) throw new Error('NO_RESULT');
  return placeFromGeocode(r);
}

/** Resolves a PIN code to an area with the platform geocoder. Returns null if it can't be resolved (never guesses). */
export async function geocodePin(pin: string): Promise<Place | null> {
  try {
    const [hit] = await Location.geocodeAsync(`${pin}, India`);
    if (!hit) return null;
    const place = await reverseGeocodePlace({ latitude: hit.latitude, longitude: hit.longitude });
    return { ...place, pincode: pin };
  } catch {
    return null;
  }
}
