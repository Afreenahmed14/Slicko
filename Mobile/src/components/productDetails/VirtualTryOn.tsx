import * as ImagePicker from 'expo-image-picker';
import { ImageSquare, MagicWand, WarningCircle } from 'phosphor-react-native';
import { memo, useState } from 'react';
import { ActivityIndicator, Image, Platform, StyleSheet, Text, View } from 'react-native';

import { ENDPOINTS } from '../../config/endpoints';
import { ApiError } from '../../services/apiClient';
import { getAuthToken } from '../../services/authToken';
import { errorMessage } from '../../services/commerce/http';
import { brand } from '../../theme/colors';
import { GUTTER } from '../../theme/spacing';
import { useTheme } from '../../theme/theme';
import { BottomSheet } from '../common/BottomSheet';
import { PrimaryButton } from '../common/PrimaryButton';

type Props = { productId: string; colourId?: string | null; garmentImageUrl?: string | null };
type Phase = 'pick' | 'processing' | 'done' | 'error';

/** The AI service is optional: set EXPO_PUBLIC_ENDPOINT_TRYON_CREATE to enable real generation. */
export const tryOnConfigured = () => !!ENDPOINTS.tryOn.create;

export const VirtualTryOn = memo(function VirtualTryOn({ productId, colourId, garmentImageUrl }: Props) {
  const { colors, typography } = useTheme();
  const [open, setOpen] = useState(false);
  const [photo, setPhoto] = useState<ImagePicker.ImagePickerAsset | null>(null);
  const [phase, setPhase] = useState<Phase>('pick');
  const [result, setResult] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const enabled = tryOnConfigured();

  const choose = async (camera: boolean) => {
    setErr(null);
    const perm = camera ? await ImagePicker.requestCameraPermissionsAsync() : await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!perm.granted) return setErr(camera ? 'Camera permission is needed to take a photo.' : 'Photo library permission is needed to choose a photo.');
    const r = await (camera ? ImagePicker.launchCameraAsync : ImagePicker.launchImageLibraryAsync)({ mediaTypes: ['images'], quality: 0.8, allowsEditing: false });
    if (!r.canceled && r.assets[0]) { setPhoto(r.assets[0]); setPhase('pick'); setResult(null); }
  };

  const generate = async () => {
    if (!photo || !ENDPOINTS.tryOn.create) return;
    setPhase('processing');
    setErr(null);
    try {
      // multipart upload through the shared API base URL / auth; the backend owns the AI provider.
      const base = process.env.EXPO_PUBLIC_API_BASE_URL?.replace(/\/$/, '');
      if (!base) throw new ApiError('NOT_CONFIGURED', 'API not configured');
      const form = new FormData();
      form.append('productId', productId);
      if (colourId) form.append('colourId', colourId);
      if (garmentImageUrl) form.append('garmentImageUrl', garmentImageUrl);
      form.append('photo', (Platform.OS === 'web' ? await (await fetch(photo.uri)).blob() : ({ uri: photo.uri, name: photo.fileName ?? 'photo.jpg', type: photo.mimeType ?? 'image/jpeg' } as never)) as never);
      const token = await getAuthToken();
      const res = await fetch(`${base}${ENDPOINTS.tryOn.create}`, { method: 'POST', body: form, headers: { Accept: 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : null) } });
      if (!res.ok) throw new ApiError('HTTP', `Try-on failed (${res.status})`, res.status);
      const body = (await res.json()) as { resultUrl?: string; data?: { resultUrl?: string } };
      const url = body.resultUrl ?? body.data?.resultUrl;
      if (!url) throw new ApiError('PARSE', 'The try-on service returned no image');
      setResult(url);
      setPhase('done');
    } catch (e) {
      setErr(errorMessage(e));
      setPhase('error');
    }
  };

  return (
    <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
      <View style={[styles.icon, { backgroundColor: brand.orange + '22' }]}><MagicWand size={20} color={brand.orange} weight="duotone" /></View>
      <View style={{ flex: 1 }}>
        <Text style={[typography.heading, { fontSize: 15, color: colors.textPrimary }]}>AI Virtual Try-On</Text>
        <Text style={{ color: colors.textSecondary, fontSize: 12.5 }}>{enabled ? 'See this on your own photo.' : 'Upload a photo — generation needs the try-on service.'}</Text>
      </View>
      <PrimaryButton label="Try on" onPress={() => setOpen(true)} style={{ height: 40, paddingHorizontal: 18 }} />

      <BottomSheet visible={open} onClose={() => phase !== 'processing' && setOpen(false)} title="Virtual Try-On">
        <View style={[styles.preview, { backgroundColor: colors.surfaceMuted }]}>
          {phase === 'done' && result ? <Image source={{ uri: result }} style={styles.fill} resizeMode="contain" accessibilityLabel="AI-generated try-on result" />
            : photo ? <Image source={{ uri: photo.uri }} style={styles.fill} resizeMode="contain" accessibilityLabel="Your photo" />
            : <View style={styles.center}><ImageSquare size={36} color={colors.textMuted} weight="light" /><Text style={{ color: colors.textMuted, marginTop: 8 }}>Add a full-length photo, facing the camera</Text></View>}
          {phase === 'processing' ? (
            <View style={[StyleSheet.absoluteFill, styles.center, { backgroundColor: colors.overlay }]}>
              <ActivityIndicator color="#fff" size="large" />
              <Text style={{ color: '#fff', marginTop: 12, fontWeight: '700' }}>Creating your look…</Text>
              <Text style={{ color: '#ffffffcc', marginTop: 4, fontSize: 12.5 }}>This can take up to a minute</Text>
            </View>
          ) : null}
        </View>
        {phase === 'done' ? <Text style={{ color: colors.textMuted, fontSize: 12, marginTop: 8 }}>AI-generated preview. Colour, drape and fit may differ from the real product.</Text> : null}
        {err ? <View style={styles.err}><WarningCircle size={18} color={colors.accent} /><Text style={{ color: colors.accent, flex: 1 }}>{err}</Text></View> : null}
        {!enabled ? <View style={styles.err}><WarningCircle size={18} color={colors.textMuted} /><Text style={{ color: colors.textSecondary, flex: 1, fontSize: 13 }}>Virtual Try-On isn’t connected yet, so no preview can be generated. No sample image is shown in its place.</Text></View> : null}
        <View style={styles.btns}>
          <PrimaryButton variant="outline" label="Gallery" onPress={() => choose(false)} disabled={phase === 'processing'} style={styles.flex} />
          {Platform.OS !== 'web' ? <PrimaryButton variant="outline" label="Camera" onPress={() => choose(true)} disabled={phase === 'processing'} style={styles.flex} /> : null}
        </View>
        <PrimaryButton label={phase === 'error' ? 'Try again' : 'Generate try-on'} onPress={generate} loading={phase === 'processing'} disabled={!enabled || !photo} style={{ marginTop: 10 }} />
      </BottomSheet>
    </View>
  );
});
const styles = StyleSheet.create({
  card: { marginHorizontal: GUTTER, marginTop: 18, borderRadius: 20, padding: 14, borderWidth: StyleSheet.hairlineWidth * 2, flexDirection: 'row', alignItems: 'center', gap: 12 },
  icon: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  preview: { height: 340, borderRadius: 20, overflow: 'hidden' },
  fill: { flex: 1 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 20 },
  err: { flexDirection: 'row', gap: 8, alignItems: 'flex-start', marginTop: 10 },
  btns: { flexDirection: 'row', gap: 10, marginTop: 14 },
  flex: { flex: 1 },
});
