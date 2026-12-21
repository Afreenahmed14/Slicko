/** A human-readable delivery area. Fields are '' when unknown — never invented. */
export type Place = { locality: string; city: string; state: string; pincode: string };

/** The subset of expo-location's reverse-geocode result we read (kept structural so it is unit-testable). */
export type GeocodeResult = {
  name?: string | null;
  street?: string | null;
  streetNumber?: string | null;
  district?: string | null;
  subregion?: string | null;
  city?: string | null;
  region?: string | null;
  postalCode?: string | null;
};

const clean = (s?: string | null) => (s ?? '').trim();
/** House/plot numbers such as "80", "12A", "221-B", "4/7" are not localities. */
const isNumeric = (s: string) => /^\d[\w\-/]{0,7}$/.test(s);

/**
 * Turns a geocoder result into locality + city.
 *  locality: sub-locality/district ("Koramangala") → else street → else a non-numeric place name.
 *  city:     city → else subregion.
 * Locality equal to the city is dropped so we never show "Bengaluru, Bengaluru".
 */
export function placeFromGeocode(r: GeocodeResult): Place {
  const city = clean(r.city) || clean(r.subregion);
  const candidates = [clean(r.district), clean(r.street), clean(r.name)].filter((c) => c && !isNumeric(c));
  const locality = candidates.find((c) => c.toLowerCase() !== city.toLowerCase()) ?? '';
  return { locality, city, state: clean(r.region), pincode: clean(r.postalCode).replace(/\D/g, '').slice(0, 6) };
}

/** "Koramangala, Bengaluru" · "Bengaluru" · "PIN 560001" · null when nothing is known. */
export function placeLabel(p: Place | null | undefined): string | null {
  if (!p) return null;
  const parts = [p.locality, p.city].filter(Boolean);
  if (parts.length) return parts.join(', ');
  if (p.state) return p.state;
  return p.pincode ? `PIN ${p.pincode}` : null;
}
