import { MapPin, WarningCircle } from 'phosphor-react-native';
import { useCallback, useEffect, useRef, useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import MapView, { Region } from 'react-native-maps';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Coords, GeocodedFields, getCurrentCoords, reverseGeocode } from '../../services/geocode';
import { elevation, useTheme } from '../../theme/theme';
import { PrimaryButton } from '../common/PrimaryButton';
import type { MapPickerProps } from './mapPickerTypes';

/**
 * Initial VIEWPORT only (all of India) used when the device location is unavailable.
 * It is not a customer coordinate: no pin exists until the customer moves the map.
 */
const INDIA_VIEWPORT: Region = { latitude: 22.5, longitude: 79, latitudeDelta: 28, longitudeDelta: 28 };
const ZOOM: Pick<Region, 'latitudeDelta' | 'longitudeDelta'> = { latitudeDelta: 0.006, longitudeDelta: 0.006 };

type Geo = { status: 'idle' | 'loading' | 'ready' | 'error'; fields: GeocodedFields | null };

export function MapPicker({ onConfirm, onCancel }: MapPickerProps) {
  const theme = useTheme();
  const { colors, typography } = theme;
  const { bottom } = useSafeAreaInsets();
  const map = useRef<MapView>(null);
  const [coords, setCoords] = useState<Coords | null>(null);
  const [geo, setGeo] = useState<Geo>({ status: 'idle', fields: null });
  const [locating, setLocating] = useState(true);
  const [locError, setLocError] = useState<string | null>(null);
  const reqId = useRef(0);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const geocode = useCallback(async (c: Coords) => {
    const id = ++reqId.current;
    setGeo((g) => ({ ...g, status: 'loading' }));
    try {
      const fields = await reverseGeocode(c);
      if (id === reqId.current) setGeo({ status: 'ready', fields });
    } catch {
      if (id === reqId.current) setGeo({ status: 'error', fields: null });
    }
  }, []);

  const locate = useCallback(async () => {
    setLocating(true);
    setLocError(null);
    try {
      const c = await getCurrentCoords();
      setCoords(c);
      map.current?.animateToRegion({ ...c, ...ZOOM }, 450);
      geocode(c);
    } catch (e) {
      setLocError(e instanceof Error && e.message === 'PERMISSION_DENIED' ? 'Location permission is off. Move the map to place the pin yourself.' : 'Couldn’t get your location. Move the map to place the pin yourself.');
    } finally {
      setLocating(false);
    }
  }, [geocode]);

  useEffect(() => {
    locate();
    return () => {
      if (timer.current) clearTimeout(timer.current);
    };
  }, [locate]);

  // Only a gesture by the customer moves the pin; programmatic moves (animateToRegion) are ignored here.
  const onRegionChangeComplete = (r: Region, details?: { isGesture?: boolean }) => {
    if (!details?.isGesture) return;
    const c = { latitude: r.latitude, longitude: r.longitude };
    setCoords(c);
    setGeo((g) => ({ ...g, status: 'loading' }));
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => geocode(c), 500);
  };

  const f = geo.fields;
  const preview = f ? [[f.houseNo, f.street].filter(Boolean).join(', '), [f.city, f.state, f.pincode].filter(Boolean).join(', ')].filter(Boolean).join('\n') : '';

  return (
    <View style={styles.root}>
      <MapView
        ref={map}
        style={StyleSheet.absoluteFill}
        initialRegion={INDIA_VIEWPORT}
        onRegionChangeComplete={onRegionChangeComplete}
        showsUserLocation
        showsMyLocationButton={false}
        rotateEnabled={false}
        accessibilityLabel="Map. Drag to move the pin."
      />
      {/* fixed centre pin: the map moves under it */}
      <View pointerEvents="none" style={styles.pinWrap}>
        <MapPin size={44} weight="fill" color={colors.accent} />
      </View>

      <View style={[styles.panel, elevation(theme, 3), { backgroundColor: colors.surface, borderColor: colors.border, paddingBottom: bottom + 16 }]}>
        {locating ? (
          <View style={styles.row}>
            <ActivityIndicator color={colors.accent} />
            <Text style={{ color: colors.textSecondary, fontSize: 13.5 }}>Finding your location…</Text>
          </View>
        ) : null}
        {locError ? (
          <View style={styles.row}>
            <WarningCircle size={20} weight="fill" color={colors.accent} />
            <Text style={{ flex: 1, color: colors.textSecondary, fontSize: 13 }}>{locError}</Text>
          </View>
        ) : null}

        {coords ? (
          <View style={{ marginTop: 6 }}>
            <Text style={[typography.caption, { color: colors.textMuted }]}>Delivery location</Text>
            {geo.status === 'loading' ? (
              <View style={[styles.row, { marginTop: 6 }]}>
                <ActivityIndicator color={colors.accent} />
                <Text style={{ color: colors.textSecondary }}>Fetching address…</Text>
              </View>
            ) : geo.status === 'error' ? (
              <Text style={{ color: colors.textPrimary, fontSize: 14, marginTop: 4 }}>We couldn’t find an address for this spot. You can still confirm it and fill in the details yourself.</Text>
            ) : (
              <Text style={{ color: colors.textPrimary, fontSize: 15, fontWeight: '700', lineHeight: 21, marginTop: 4 }}>{preview || 'No address details found — you can fill them in yourself.'}</Text>
            )}
          </View>
        ) : !locating ? (
          <Text style={{ color: colors.textPrimary, fontSize: 14, marginTop: 6 }}>Drag the map so the pin sits on your delivery spot.</Text>
        ) : null}

        <View style={[styles.row, { marginTop: 14, gap: 10 }]}>
          <PrimaryButton label="My location" variant="outline" onPress={locate} loading={locating} style={{ flex: 1 }} accessibilityHint="Centers the map on your current location" />
          <PrimaryButton label="Confirm location" disabled={!coords || geo.status === 'loading'} onPress={() => coords && onConfirm({ coords, fields: geo.fields })} style={{ flex: 1.4 }} />
        </View>
        <Text onPress={onCancel} accessibilityRole="button" style={{ color: colors.textSecondary, fontWeight: '700', textAlign: 'center', marginTop: 12, padding: 4 }}>Enter address manually instead</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  pinWrap: { position: 'absolute', left: 0, right: 0, top: 0, bottom: 0, alignItems: 'center', justifyContent: 'center', paddingBottom: 44 },
  panel: { position: 'absolute', left: 0, right: 0, bottom: 0, borderTopLeftRadius: 24, borderTopRightRadius: 24, borderWidth: StyleSheet.hairlineWidth * 2, paddingHorizontal: 20, paddingTop: 18 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 10 },
});
