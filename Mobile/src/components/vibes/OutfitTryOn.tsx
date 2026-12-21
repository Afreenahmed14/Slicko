import * as ImagePicker from 'expo-image-picker';
import { LinearGradient } from 'expo-linear-gradient';
import type { Icon } from 'phosphor-react-native';
import { ArrowsClockwise, ArrowsLeftRight, Camera, Check, ImageSquare, MagicWand, ShareNetwork, ShieldCheck, ShoppingBag, UploadSimple, WarningCircle, X } from 'phosphor-react-native';
import { memo, useCallback, useRef, useState, type ReactNode } from 'react';
import { Image, Modal, Platform, ScrollView, Share, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { PressableScale } from '../common/PressableScale';
import { BeforeAfter, PhotoGuide, ProcessingStage, ThumbStack } from './TryOnParts';
import { buzz } from './vibesUi';
import { deleteTryOnPhoto, outfitTryOnConfigured, runOutfitTryOn } from '../../services/tryOn';
import { errorMessage } from '../../services/commerce/http';
import { brand } from '../../theme/colors';
import { GUTTER } from '../../theme/spacing';
import { useTheme } from '../../theme/theme';
import type { LineChoice, LineView } from '../../types/vibes';

type Phase = 'pick' | 'confirm' | 'processing' | 'result' | 'error';
type Mode = 'compare' | 'after' | 'before';
type Props = { reelId: string; selected: LineView[]; excluded: LineView[]; choices: Record<string, LineChoice> };

const STEPS: { icon: Icon; title: string }[] = [
  { icon: UploadSimple, title: 'Upload' },
  { icon: MagicWand, title: 'Generate' },
  { icon: ArrowsLeftRight, title: 'Compare' },
];

/**
 * "SEE HOW THIS LOOKS ON YOU". The customer's real photo + the SELECTED products go to the backend
 * try-on service; deselected pieces are sent as `excludedProductIds` and shown as "not included".
 * No sample/placeholder result is ever displayed.
 */
export const OutfitTryOn = memo(function OutfitTryOn({ reelId, selected, excluded, choices }: Props) {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const enabled = outfitTryOnConfigured();
  const [open, setOpen] = useState(false);
  const [phase, setPhase] = useState<Phase>('pick');
  const [consent, setConsent] = useState(false);
  const [photo, setPhoto] = useState<ImagePicker.ImagePickerAsset | null>(null);
  const [result, setResult] = useState<string | null>(null);
  const [mode, setMode] = useState<Mode>('compare');
  const [err, setErr] = useState<string | null>(null);
  const abort = useRef<AbortController | null>(null);
  const canTry = enabled && selected.length > 0;
  const stageH = Math.min(Math.round((Math.min(width, 560) - GUTTER * 2) * 1.25), Math.round(height * 0.5));

  const reset = useCallback(() => { abort.current?.abort(); setPhoto(null); setResult(null); setErr(null); setConsent(false); setMode('compare'); setPhase('pick'); }, []);
  const close = useCallback(() => { setOpen(false); reset(); }, [reset]); // the photo is dropped from memory on close

  const choose = async (camera: boolean) => {
    setErr(null);
    const perm = camera ? await ImagePicker.requestCameraPermissionsAsync() : await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!perm.granted) { setErr(camera ? 'Camera permission is needed to take a photo.' : 'Photo library permission is needed to choose a photo.'); return; }
    const r = await (camera ? ImagePicker.launchCameraAsync : ImagePicker.launchImageLibraryAsync)({ mediaTypes: ['images'], quality: 0.8, allowsEditing: false });
    if (!r.canceled && r.assets[0]) { setPhoto(r.assets[0]); setResult(null); setPhase('confirm'); }
  };

  const generate = async () => {
    if (!photo || !consent || phase === 'processing') return;
    const ctrl = new AbortController();
    abort.current = ctrl;
    setErr(null);
    setPhase('processing');
    try {
      const r = await runOutfitTryOn({
        photo, reelId, consent: true, signal: ctrl.signal,
        items: selected.map((v) => ({ productId: v.id, size: choices[v.id]?.size ?? undefined, color: v.colour?.name })),
        excludedProductIds: excluded.map((v) => v.id),
      });
      void deleteTryOnPhoto(r.jobId); // privacy: the uploaded source photo is not kept once the result exists
      setResult(r.resultUrl);
      setMode('compare');
      setPhase('result');
      buzz('success');
    } catch (e) {
      if (ctrl.signal.aborted) return;
      setErr(errorMessage(e));
      setPhase('error');
    }
  };

  const cancel = () => { abort.current?.abort(); setPhase(photo ? 'confirm' : 'pick'); };
  const failImage = () => { setErr('The generated image couldn’t be loaded.'); setPhase('error'); };

  /* ───────── sticky footer per phase ───────── */
  let footer: ReactNode = null;
  if (phase === 'pick') {
    footer = (
      <View style={styles.footerRow}>
        <View style={{ flex: 1.3 }}><GradButton label="UPLOAD PHOTO" icon={UploadSimple} disabled={!consent} onPress={() => choose(false)} a11y="Choose from gallery" /></View>
        {Platform.OS !== 'web' ? <View style={{ flex: 1 }}><OutlineButton label="Camera" icon={Camera} disabled={!consent} onPress={() => choose(true)} a11y="Take a photo" /></View> : null}
      </View>
    );
  } else if (phase === 'confirm') {
    footer = (
      <View style={{ gap: 10 }}>
        <GradButton label="TRY THIS OUTFIT ON ME" icon={MagicWand} onPress={generate} />
        <OutlineButton label="Choose a different photo" subtle onPress={() => { setPhoto(null); setPhase('pick'); }} />
      </View>
    );
  } else if (phase === 'processing') {
    footer = <OutlineButton label="Cancel" subtle onPress={cancel} />;
  } else if (phase === 'result') {
    footer = (
      <View style={{ gap: 10 }}>
        <View style={styles.footerRow}>
          <View style={{ flex: 1 }}><OutlineButton label="Retry" icon={ArrowsClockwise} onPress={generate} /></View>
          <View style={{ flex: 1 }}><OutlineButton label="Save" icon={ShareNetwork} a11y="Save or share result" onPress={() => { if (result) Share.share({ message: result, url: result }).catch(() => {}); }} /></View>
        </View>
        <GradButton label="BACK TO SHOPPING" icon={ShoppingBag} onPress={close} />
      </View>
    );
  } else if (phase === 'error') {
    footer = (
      <View style={{ gap: 10 }}>
        {photo ? <GradButton label="TRY AGAIN" icon={ArrowsClockwise} onPress={generate} /> : null}
        <OutlineButton label="Choose another photo" subtle onPress={() => { setPhoto(null); setErr(null); setPhase('pick'); }} />
      </View>
    );
  }

  const MODES: { id: Mode; label: string; a11y: string }[] = [
    { id: 'compare', label: 'COMPARE', a11y: 'Compare before and after' },
    { id: 'after', label: 'AI PREVIEW', a11y: 'Show AI preview' },
    { id: 'before', label: 'ORIGINAL', a11y: 'Show original photo' },
  ];

  return (
    <View style={[styles.section, { backgroundColor: colors.surface, borderColor: colors.border }]}>
      <LinearGradient colors={[brand.gradientPink + '26', brand.purple + '12', brand.purple + '00']} start={{ x: 0.2, y: 0 }} end={{ x: 0.6, y: 1 }} style={styles.wash} pointerEvents="none" />
      <View style={styles.head}>
        <LinearGradient colors={[brand.gradientPink, brand.orange]} style={styles.icon}><MagicWand size={22} weight="fill" color="#fff" /></LinearGradient>
        <View style={{ flex: 1 }}>
          <Text style={[styles.eyebrow, { color: colors.accent }]}>AI VIRTUAL TRY-ON</Text>
          <Text style={[styles.title, { color: colors.textPrimary }]} accessibilityRole="header">See how this looks on you</Text>
        </View>
      </View>
      <Text style={{ color: colors.textSecondary, fontSize: 14, lineHeight: 20 }}>Upload your photo and let AI show you how this complete outfit could look on you.</Text>

      <View style={styles.steps}>
        {STEPS.map((s, i) => (
          <View key={s.title} style={[styles.step, { backgroundColor: colors.surfaceMuted }]}>
            <s.icon size={18} weight="duotone" color={colors.accent} />
            <Text numberOfLines={1} style={{ color: colors.textPrimary, fontSize: 11, fontWeight: '700' }}>{i + 1}. {s.title}</Text>
          </View>
        ))}
      </View>

      {selected.length ? (
        <View style={styles.piecesRow}>
          <ThumbStack items={selected} />
          <Text style={{ color: colors.textSecondary, fontSize: 12.5, flex: 1 }}>{selected.length} piece{selected.length === 1 ? '' : 's'} will be tried on</Text>
        </View>
      ) : null}
      {excluded.length ? <Text style={{ color: colors.textMuted, fontSize: 12 }}>Not included: {excluded.map((v) => v.line.product.name).join(', ')}</Text> : null}
      {!enabled ? <View style={styles.note}><WarningCircle size={16} color={colors.textMuted} /><Text style={{ color: colors.textSecondary, fontSize: 12.5, flex: 1 }}>Virtual try-on isn’t connected yet, so no preview can be generated. No sample image is shown in its place.</Text></View> : null}
      {enabled && !selected.length ? <Text style={{ color: colors.textSecondary, fontSize: 12.5 }}>Select at least one outfit item to try it on.</Text> : null}
      <PressableScale onPress={canTry ? () => { buzz('medium'); setOpen(true); } : undefined} accessibilityRole="button" accessibilityLabel="Try this outfit on me" accessibilityState={{ disabled: !canTry }} style={[{ borderRadius: 27 }, !canTry && { opacity: 0.4 }]}>
        <LinearGradient colors={[brand.gradientPink, brand.orange]} start={{ x: 0, y: 0.5 }} end={{ x: 1, y: 0.5 }} style={styles.cta}>
          <MagicWand size={18} weight="fill" color="#fff" /><Text style={styles.ctaText}>TRY THIS OUTFIT ON ME</Text>
        </LinearGradient>
      </PressableScale>

      <Modal visible={open} animationType="slide" onRequestClose={() => (phase === 'processing' ? cancel() : close())}>
        <View style={{ flex: 1, backgroundColor: colors.background, paddingTop: insets.top + 6 }}>
          <View style={styles.modalHead}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
              <Text style={[styles.modalTitle, { color: colors.textPrimary }]} accessibilityRole="header">Virtual Try-On</Text>
              <LinearGradient colors={[brand.gradientPink, brand.orange]} style={styles.aiChip}><Text style={styles.aiChipText}>AI</Text></LinearGradient>
            </View>
            <PressableScale onPress={close} accessibilityRole="button" accessibilityLabel="Close try-on" hitSlop={10} style={[styles.x, { backgroundColor: colors.surfaceMuted }]}><X size={18} color={colors.textPrimary} /></PressableScale>
          </View>

          <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ alignItems: 'center', paddingVertical: 12 }}>
            <View style={{ width: Math.min(width, 560), paddingHorizontal: GUTTER, gap: 16 }}>
              {phase === 'pick' ? (
                <>
                  <PhotoGuide height={stageH} />
                  <View style={styles.piecesRow}>
                    <ThumbStack items={selected} />
                    <Text style={{ color: colors.textSecondary, fontSize: 12.5, flex: 1 }}>Trying on {selected.length} piece{selected.length === 1 ? '' : 's'}</Text>
                  </View>
                  <PressableScale onPress={() => setConsent((c) => !c)} accessibilityRole="checkbox" accessibilityState={{ checked: consent }} accessibilityLabel="I consent to uploading my photo for the try-on" style={[styles.consent, { backgroundColor: colors.surfaceMuted }]}>
                    <View style={[styles.box, consent ? { backgroundColor: colors.accent, borderColor: colors.accent } : { borderColor: colors.textMuted }]}>{consent ? <Check size={14} weight="bold" color="#fff" /> : null}</View>
                    <Text style={{ color: colors.textSecondary, fontSize: 12.5, lineHeight: 18, flex: 1 }}>I agree to upload my photo to SLICKO’s AI try-on service. It is sent over a secure connection, used only to create this preview, and deleted once your result is ready.</Text>
                  </PressableScale>
                  {err ? <Text style={{ color: colors.accent, fontSize: 13 }}>{err}</Text> : null}
                </>
              ) : null}

              {(phase === 'confirm' || phase === 'processing') && photo ? (
                <>
                  {phase === 'processing'
                    ? <ProcessingStage uri={photo.uri} height={stageH} />
                    : <View style={[styles.stage, { height: stageH, backgroundColor: colors.surfaceMuted }]}><Image source={{ uri: photo.uri }} style={StyleSheet.absoluteFill} resizeMode="contain" accessibilityLabel="Your photo" /></View>}
                  <View style={{ gap: 8 }}>
                    <Text style={{ color: colors.textPrimary, fontWeight: '700', fontSize: 13 }}>Outfit used ({selected.length})</Text>
                    <View style={styles.chips}>{selected.map((v) => <View key={v.id} style={[styles.chip, { borderColor: colors.accent }]}><Text style={{ color: colors.textPrimary, fontSize: 11.5, fontWeight: '600' }}>{v.line.product.name}</Text></View>)}</View>
                  </View>
                  {excluded.length ? <View style={{ gap: 8 }}><Text style={{ color: colors.textMuted, fontWeight: '700', fontSize: 12.5 }}>Not included</Text><View style={styles.chips}>{excluded.map((v) => <View key={v.id} style={[styles.chip, { borderColor: colors.border }]}><Text style={{ color: colors.textMuted, fontSize: 11.5 }}>{v.line.product.name}</Text></View>)}</View></View> : null}
                  <View style={styles.note}><ShieldCheck size={16} color={colors.textMuted} /><Text style={{ color: colors.textMuted, fontSize: 12, flex: 1 }}>Sent securely and deleted after your preview is ready.</Text></View>
                </>
              ) : null}

              {phase === 'result' && result && photo ? (
                <>
                  <View style={[styles.seg, { backgroundColor: colors.surfaceMuted }]}>
                    {MODES.map((m) => {
                      const on = mode === m.id;
                      return <PressableScale key={m.id} onPress={() => setMode(m.id)} accessibilityRole="button" accessibilityState={{ selected: on }} accessibilityLabel={m.a11y} scaleTo={0.97} style={[styles.segBtn, on && { backgroundColor: colors.accent }]}><Text style={{ color: on ? colors.onAccent : colors.textPrimary, fontWeight: '800', fontSize: 10.5, letterSpacing: 0.9 }}>{m.label}</Text></PressableScale>;
                    })}
                  </View>
                  {mode === 'compare'
                    ? <BeforeAfter before={photo.uri} after={result} height={stageH} onAfterError={failImage} />
                    : (
                      <View style={[styles.stage, { height: stageH, backgroundColor: colors.surfaceMuted }]}>
                        <Image source={{ uri: mode === 'before' ? photo.uri : result }} style={StyleSheet.absoluteFill} resizeMode="contain" accessibilityLabel={mode === 'before' ? 'Your original photo' : 'AI-generated try-on result'} onError={() => { if (mode === 'after') failImage(); }} />
                      </View>
                    )}
                  {mode === 'compare' ? <Text style={{ color: colors.textSecondary, fontSize: 12.5, textAlign: 'center' }}>Drag the handle to compare</Text> : null}
                  <Text style={{ color: colors.textMuted, fontSize: 12 }}>AI-generated preview. Colour, drape and fit may differ from the real products.</Text>
                  {excluded.length ? <Text style={{ color: colors.textMuted, fontSize: 12 }}>Not included in this preview: {excluded.map((v) => v.line.product.name).join(', ')}</Text> : null}
                </>
              ) : null}

              {phase === 'error' ? (
                <View style={[styles.stage, { height: Math.min(stageH, 300), backgroundColor: colors.surfaceMuted }]}>
                  <WarningCircle size={40} color={colors.accent} />
                  <Text style={{ color: colors.textPrimary, fontWeight: '700', fontSize: 16, marginTop: 10, textAlign: 'center' }}>We couldn’t create your preview</Text>
                  {err ? <Text style={{ color: colors.textSecondary, textAlign: 'center', marginTop: 6, fontSize: 13 }}>{err}</Text> : null}
                </View>
              ) : null}
            </View>
          </ScrollView>

          {/* Primary action stays pinned within thumb reach and clear of the home indicator. */}
          <View style={[styles.footer, { backgroundColor: colors.background, borderTopColor: colors.border, paddingBottom: Math.max(insets.bottom, 14) }]}>
            <View style={{ width: Math.min(width, 560), paddingHorizontal: GUTTER }}>{footer}</View>
          </View>
        </View>
      </Modal>
    </View>
  );
});

function GradButton({ label, onPress, icon: I, disabled, a11y }: { label: string; onPress: () => void; icon?: Icon; disabled?: boolean; a11y?: string }) {
  return (
    <PressableScale onPress={disabled ? undefined : () => { buzz('medium'); onPress(); }} accessibilityRole="button" accessibilityLabel={a11y ?? label} accessibilityState={{ disabled: !!disabled }} style={[{ borderRadius: 27 }, disabled && { opacity: 0.4 }]}>
      <LinearGradient colors={[brand.gradientPink, brand.orange]} start={{ x: 0, y: 0.5 }} end={{ x: 1, y: 0.5 }} style={styles.cta}>
        {I ? <I size={18} weight="fill" color="#fff" /> : null}<Text style={styles.ctaText}>{label}</Text>
      </LinearGradient>
    </PressableScale>
  );
}

function OutlineButton({ label, onPress, icon: I, disabled, subtle, a11y }: { label: string; onPress: () => void; icon?: Icon; disabled?: boolean; subtle?: boolean; a11y?: string }) {
  const { colors } = useTheme();
  const tone = subtle ? colors.textPrimary : colors.accent;
  return (
    <PressableScale onPress={disabled ? undefined : onPress} accessibilityRole="button" accessibilityLabel={a11y ?? label} accessibilityState={{ disabled: !!disabled }}
      style={[styles.outline, { borderColor: subtle ? colors.border : colors.accent }, disabled && { opacity: 0.4 }]}>
      {I ? <I size={18} color={tone} /> : null}<Text style={{ color: tone, fontWeight: '700', fontSize: 14 }}>{label}</Text>
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  section: { marginHorizontal: GUTTER, borderRadius: 26, borderWidth: 1, padding: 18, gap: 14, overflow: 'hidden' },
  wash: { position: 'absolute', top: 0, left: 0, right: 0, height: 170 },
  head: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  icon: { width: 46, height: 46, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  eyebrow: { fontSize: 10, fontWeight: '800', letterSpacing: 1.8 },
  title: { fontSize: 20, lineHeight: 25, fontWeight: '800', letterSpacing: -0.3, marginTop: 2 },
  steps: { flexDirection: 'row', gap: 8 },
  step: { flex: 1, minWidth: 0, borderRadius: 14, paddingVertical: 10, paddingHorizontal: 6, alignItems: 'center', gap: 6 },
  piecesRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  note: { flexDirection: 'row', gap: 8, alignItems: 'flex-start' },
  cta: { height: 54, borderRadius: 27, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 9, paddingHorizontal: 16 },
  ctaText: { color: '#fff', fontSize: 14.5, fontWeight: '800', letterSpacing: 1.1 },
  modalHead: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: GUTTER, paddingBottom: 6 },
  modalTitle: { fontSize: 22, fontWeight: '800', letterSpacing: -0.3 },
  aiChip: { height: 22, borderRadius: 11, paddingHorizontal: 8, justifyContent: 'center' },
  aiChipText: { color: '#fff', fontSize: 10.5, fontWeight: '800', letterSpacing: 1 },
  x: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  stage: { borderRadius: 24, overflow: 'hidden', alignItems: 'center', justifyContent: 'center', padding: 20 },
  consent: { flexDirection: 'row', gap: 12, alignItems: 'flex-start', borderRadius: 16, padding: 14 },
  box: { width: 22, height: 22, borderRadius: 7, borderWidth: 1.8, alignItems: 'center', justifyContent: 'center', marginTop: 1 },
  footer: { alignItems: 'center', borderTopWidth: StyleSheet.hairlineWidth * 2, paddingTop: 12 },
  footerRow: { flexDirection: 'row', gap: 10 },
  outline: { height: 50, borderRadius: 25, borderWidth: 1.5, flexDirection: 'row', gap: 8, alignItems: 'center', justifyContent: 'center' },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  chip: { borderWidth: 1, borderRadius: 14, paddingHorizontal: 10, paddingVertical: 5 },
  seg: { flexDirection: 'row', borderRadius: 22, padding: 4, gap: 2 },
  segBtn: { flex: 1, height: 38, borderRadius: 19, alignItems: 'center', justifyContent: 'center' },
});
