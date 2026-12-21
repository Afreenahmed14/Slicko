import { MapTrifold } from 'phosphor-react-native';

import { EmptyState } from '../common/EmptyState';
import type { MapPickerProps } from './mapPickerTypes';

/** react-native-maps has no web implementation: say so honestly; manual entry still works. */
export function MapPicker({ onCancel }: MapPickerProps) {
  return <EmptyState icon={MapTrifold} title="Map selection isn’t available on web" message="Use the SLICKO mobile app to pick a location on the map, or enter your address manually." actionLabel="Enter address manually" onAction={onCancel} />;
}
