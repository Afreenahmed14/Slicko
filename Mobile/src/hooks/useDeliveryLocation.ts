import { deliveryStore } from '../store/deliveryLocation';
import { Place, placeLabel } from '../utils/place';

export { ensureDeviceLocation, locationActions, refreshDeviceLocation } from '../store/deliveryLocation';

/**
 * What the app should show as "Delivering to".
 *  - mode 'auto'   → the GPS-detected place (only once it is really detected)
 *  - mode 'manual' → the customer's chosen address / PIN
 * `source` says which one it is, so UI never presents a GPS guess as a saved address.
 */
export function useDeliveryLocation() {
  const s = deliveryStore.use();
  const place: Place | null = s.mode === 'manual' ? s.manual?.place ?? null : s.device.status === 'ready' ? s.device.place : null;
  const source: 'gps' | 'address' | 'pin' | null = !place ? null : s.mode === 'manual' ? s.manual!.source : 'gps';
  return {
    hydrated: s.hydrated,
    mode: s.mode,
    manual: s.manual,
    device: s.device,
    place,
    source,
    label: placeLabel(place),
    pin: place?.pincode || null,
  };
}
