import { router } from 'expo-router';

import { MapPicker } from '../components/address/MapPicker';
import { SubScreen } from '../components/common/SubScreen';
import { addressDraft } from '../store/addressDraft';

/** Optional map step. Hands the confirmed pin (+ geocoded fields) back to the address form via `addressDraft`. */
export default function AddressMapScreen() {
  return (
    <SubScreen title="Select on map">
      <MapPicker
        onCancel={() => router.back()}
        onConfirm={({ coords, fields }) => {
          addressDraft.set({ fields, latitude: coords.latitude, longitude: coords.longitude });
          router.back();
        }}
      />
    </SubScreen>
  );
}
