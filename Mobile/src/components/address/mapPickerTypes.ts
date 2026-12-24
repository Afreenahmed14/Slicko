import type { Coords, GeocodedFields } from '../../services/geocode';

export type MapPickerProps = {
  onConfirm: (result: { coords: Coords; fields: GeocodedFields | null }) => void;
  onCancel: () => void;
};
