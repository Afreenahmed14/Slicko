import { createStore } from './createStore';
import type { GeocodedFields } from '../services/geocode';

/** Hand-off from the map screen back to the address form (consumed once by the form). */
export const addressDraft = createStore<{ fields: GeocodedFields | null; latitude: number | null; longitude: number | null }>({ fields: null, latitude: null, longitude: null });
export const clearAddressDraft = () => addressDraft.set({ fields: null, latitude: null, longitude: null });
