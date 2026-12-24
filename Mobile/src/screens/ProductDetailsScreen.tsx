import { router, useLocalSearchParams } from 'expo-router';
import { CheckCircle, CloudSlash, Prohibit, Star, WarningCircle } from 'phosphor-react-native';
import { ComponentRef, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ScrollView, StyleSheet, Text, View, NativeSyntheticEvent, NativeScrollEvent } from 'react-native';
import Animated, { FadeInDown, FadeOutDown } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { SimilarSheet } from '../components/profile/SimilarSheet';
import { ProductActions } from '../components/productDetails/ProductActions';
import { ColourSelector } from '../components/productDetails/ColourSelector';
import { DeliveryInformation } from '../components/productDetails/DeliveryInformation';
import { GalleryHandle, ProductGallery } from '../components/productDetails/ProductGallery';
import { HeaderHandle, ProductHeader } from '../components/productDetails/ProductHeader';
import { ProductOverview } from '../components/productDetails/ProductOverview';
import { ProductPurchaseBar } from '../components/productDetails/ProductPurchaseBar';
import { MoreLikeThis } from '../components/productDetails/MoreLikeThis';
import { PeopleAlsoViewed } from '../components/productDetails/PeopleAlsoViewed';
import { CompleteTheLook, RecentlyViewed } from '../components/productDetails/ProductRails';
import { SimilarProductsGrid } from '../components/productDetails/SimilarProductsGrid';
import { SimilarStrip } from '../components/productDetails/SimilarStrip';
import { ProductReviews } from '../components/productDetails/ProductReviews';
import { ProductSpecifications } from '../components/productDetails/ProductSpecifications';
import { FlightHandle, ProductToCartAnimation } from '../components/productDetails/ProductToCartAnimation';
import { SizeSelector } from '../components/productDetails/SizeSelector';
import { SmartSizeAssistant } from '../components/productDetails/SmartSizeAssistant';
import { VirtualTryOn } from '../components/productDetails/VirtualTryOn';
import { colourStock, sizesFor, unitsFor, validateSelection } from '../components/productDetails/variantUtils';
import { EmptyState } from '../components/common/EmptyState';
import { Skeleton } from '../components/common/Skeleton';
import { IMG } from '../data/images';
import { cartActions, cartUnitCount, getCartState } from '../hooks/useCart';
import { useIsOffline } from '../hooks/useNetworkStatus';
import { ApiError } from '../services/apiClient';
import { errorMessage } from '../services/commerce/http';
import { getProductDetails } from '../services/productDetails';
import { bounceCart, holdBadge, releaseBadge } from '../store/cartUi';
import { rememberViewed, useRecentlyViewed } from '../store/recent';
import { GUTTER } from '../theme/spacing';
import { elevation, useTheme } from '../theme/theme';
import type { ColourVariant, ProductDetails } from '../types/productDetails';

type Load = { status: 'loading' | 'ready' | 'error'; product: ProductDetails | null; error: ApiError | null };
type Toast = { kind: 'ok' | 'error' | 'info'; text: string; retry?: () => void } | null;

function useProduct(id: string) {
  const [s, setS] = useState<Load>({ status: 'loading', product: null, error: null });
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    let live = true;
    setS((p) => ({ status: 'loading', product: p.product?.id === id ? p.product : null, error: null }));
    getProductDetails(id)
      .then((product) => live && setS({ status: 'ready', product, error: null }))
      .catch((e) => live && setS({ status: 'error', product: null, error: e instanceof ApiError ? e : new ApiError('NETWORK', 'Failed') }));
    return () => { live = false; };
  }, [id, attempt]);
  return { ...s, retry: useCallback(() => setAttempt((a) => a + 1), []) };
}

export default function ProductDetailsScreen() {
  const theme = useTheme();
  const { colors } = theme;
  const insets = useSafeAreaInsets();
  const { id: rawId } = useLocalSearchParams<{ id: string }>();
  const id = Array.isArray(rawId) ? rawId[0] : rawId;
  const offline = useIsOffline();
  const previewOnly = typeof id === 'string' && id.startsWith('dummyjson-');

  // The card the customer tapped is already in the recently-viewed store, so the hero photo appears instantly.
  const hint = useRecentlyViewed().find((p) => p.id === id);
  const { status, product, error, retry } = useProduct(id);

  const [colourId, setColourId] = useState<string | null>(null);
  const [size, setSize] = useState<string | null>(null);
  const [sizeError, setSizeError] = useState(false);
  const [busy, setBusy] = useState<'add' | 'buy' | null>(null);
  const [toast, setToast] = useState<Toast>(null);
  const [scrolled, setScrolled] = useState(false);
  const [lower, setLower] = useState(false);
  const [sheet, setSheet] = useState(false);
  const busyRef = useRef(false);
  const galleryRef = useRef<GalleryHandle>(null);
  const headerRef = useRef<HeaderHandle>(null);
  const flightRef = useRef<FlightHandle>(null);
  const scrollRef = useRef<ComponentRef<typeof ScrollView>>(null);
  const sizeY = useRef(0);
  const similarY = useRef(0);
  const wantSimilar = useRef(false);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Defaults once the product arrives: first colour that has stock.
  useEffect(() => {
    if (!product) return;
    rememberViewed({ id: product.id, name: product.name, price: product.price, currency: product.currency, imageUrl: product.images[0] ?? hint?.imageUrl ?? null, imageKey: hint?.imageKey, category: product.category, rating: product.rating });
    const first = product.colours?.find((c) => colourStock(c) > 0) ?? product.colours?.[0];
    setColourId(first?.id ?? null);
    setSize(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [product?.id]);
  useEffect(() => {
    const t = setTimeout(() => setLower(true), 1400); // lower sections mount once the hero has settled…
    return () => { clearTimeout(t); if (toastTimer.current) clearTimeout(toastTimer.current); };
  }, []);

  const colour: ColourVariant | null = useMemo(() => product?.colours?.find((c) => c.id === colourId) ?? null, [product, colourId]);
  const sizes = useMemo(() => (product ? sizesFor(product, colour) : []), [product, colour]);
  const units = product ? unitsFor(product, colour, size) : null;
  const images = colour?.images?.length ? colour.images : product?.images ?? [];
  const price = colour?.price ?? product?.price ?? hint?.price ?? 0;
  const mrp = colour?.mrp ?? product?.mrp;
  const allOut = !!product && (product.availability === 'out_of_stock' || product.availability === 'unavailable' ||
    (product.colours?.length ? product.colours.every((c) => colourStock(c) <= 0) : sizes.length ? sizes.every((s) => s.stock <= 0) : product.stock === 0));

  const show = useCallback((t: Toast, ms = 2600) => {
    if (toastTimer.current) clearTimeout(toastTimer.current);
    setToast(t);
    if (t && t.kind !== 'error') toastTimer.current = setTimeout(() => setToast(null), ms);
  }, []);

  const pickColour = useCallback((c: ColourVariant) => {
    setColourId(c.id);
    setSize((cur) => (cur && c.sizes && (c.sizes.find((s) => s.size === cur)?.stock ?? 0) <= 0 ? null : cur));
  }, []);

  /** Validate → API → (only on success) animation + badge + confirmation. */
  const purchase = useCallback(async (mode: 'add' | 'buy') => {
    if (!product || busyRef.current) return;
    const v = validateSelection(product, colour, size);
    if (!v.ok) {
      if (v.reason === 'size') { setSizeError(true); scrollRef.current?.scrollTo({ y: Math.max(0, sizeY.current - 120), animated: true }); }
      show({ kind: 'info', text: v.message });
      return;
    }
    setSizeError(false);
    busyRef.current = true;
    setBusy(mode);
    const before = cartUnitCount(getCartState().cart);
    holdBadge(1); // pre-hold so the badge can never tick up before the animation lands
    const ok = await cartActions.add({
      productId: product.id, quantity: 1, size: size ?? undefined, color: colour?.name,
      snapshot: { name: product.name, price, currency: product.currency, imageUrl: images[0] ?? hint?.imageUrl ?? null, imageKey: hint?.imageKey },
    });
    busyRef.current = false;
    setBusy(null);
    if (!ok) {
      releaseBadge(1);
      const msg = getCartState().actionError ?? 'Couldn’t add this to your bag.';
      cartActions.dismissError();
      show({ kind: 'error', text: msg, retry: () => purchase(mode) }); // cart count untouched: only a successful response ever changes it
      return;
    }
    const added = Math.max(0, cartUnitCount(getCartState().cart) - before);
    if (mode === 'buy') { releaseBadge(1); router.push('/checkout/address'); return; }
    if (added === 0) { releaseBadge(1); show({ kind: 'info', text: 'You already have the maximum quantity of this item in your bag.' }); return; }

    holdBadge(added); // badge shows the new total only when the folded product lands
    releaseBadge(1); // (swap the pre-hold for the real amount in one synchronous step: no flash)
    const [from, to] = await Promise.all([galleryRef.current?.measure() ?? null, headerRef.current?.measureCart() ?? null]);
    const cur = galleryRef.current?.current();
    const source = cur?.uri ? { uri: cur.uri } : cur?.imageKey ? IMG[cur.imageKey] : undefined;
    const land = () => { bounceCart(); show({ kind: 'ok', text: 'Added to Bag!' }, 2200); };
    if (from && to && source && flightRef.current) {
      // Capture the on-screen part of the hero image (it can be scrolled partly off-screen).
      const top = Math.max(from.y, insets.top);
      const visibleH = Math.min(from.y + from.height, top + from.height) - top;
      const rect = visibleH > 80 ? { ...from, y: top, height: Math.min(from.height, visibleH) } : from;
      flightRef.current.play({ source, from: rect, to, units: added, onLand: land });
    } else {
      releaseBadge(added);
      land();
    }
  }, [product, colour, size, price, images, hint, show, insets.top]);

  /** "More Like This": make sure the lower sections exist, then glide down to the related products. */
  const goSimilar = useCallback(() => {
    wantSimilar.current = true;
    setLower(true);
    if (similarY.current > 0) {
      wantSimilar.current = false;
      scrollRef.current?.scrollTo({ y: Math.max(0, similarY.current - 90), animated: true });
    }
  }, []);

  const onScroll = useCallback((e: NativeSyntheticEvent<NativeScrollEvent>) => {
    const y = e.nativeEvent.contentOffset.y;
    setScrolled((s) => (s ? y > 220 : y > 260));
    if (y > 240) setLower(true);
  }, []);

  const bottomPad = 52 + 16 + Math.max(insets.bottom, 12) + 40;
  const crumb = product?.breadcrumb?.join('  ›  ') ?? product?.category;

  // ── page-level states ──
  if (status === 'error' && !product) {
    const gone = error?.status === 404 || error?.status === 410;
    const off = error?.code === 'OFFLINE' || error?.code === 'NETWORK' || error?.code === 'TIMEOUT';
    return (
      <View style={[styles.root, { backgroundColor: colors.background }]}>
        <ProductHeader ref={headerRef} productId={id} name="" scrolled={false} />
        <View style={{ flex: 1, justifyContent: 'center' }}>
          <EmptyState
            icon={gone ? Prohibit : off ? CloudSlash : WarningCircle}
            title={gone ? 'Product unavailable' : off ? 'You’re offline' : 'Couldn’t load this product'}
            message={gone ? 'This item is no longer available.' : errorMessage(error)}
            actionLabel={gone ? 'Back to shopping' : 'Try again'}
            onAction={gone ? () => router.replace('/home') : retry}
          />
        </View>
      </View>
    );
  }

  const loading = !product;
  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <ScrollView ref={scrollRef} onScroll={onScroll} scrollEventThrottle={32} showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: bottomPad }} keyboardShouldPersistTaps="handled">
        {offline ? <View style={[styles.offline, { backgroundColor: colors.accent, marginTop: insets.top + 54 }]}><Text style={styles.offlineText}>You’re offline — some details may be out of date.</Text></View> : null}
        <ProductGallery
          ref={galleryRef}
          images={images}
          hint={hint ? { imageUrl: hint.imageUrl, imageKey: hint.imageKey } : undefined}
          videoUrl={colour?.videoUrl ?? product?.videoUrl}
          spinFrames={colour?.spinFrames ?? product?.spinFrames}
          loading={loading}
          topInset={insets.top}
          resetKey={`${id}:${colourId ?? ''}:${product ? 1 : 0}`}
          overlay={product ? (
            <View style={{ alignItems: 'flex-end', gap: 8 }}>
              <MoreLikeThis onPress={goSimilar} scrolled={scrolled} />
              {product.rating ? (
                <View style={[styles.rate, { backgroundColor: colors.surface, borderColor: colors.border }]}>
                  <Text style={[styles.rateText, { color: colors.textPrimary }]}>{product.rating.toFixed(1)}</Text>
                  <Star size={13} weight="fill" color="#FF5A00" />
                  {product.reviewCount ? <><View style={[styles.rateDivider, { backgroundColor: colors.border }]} /><Text style={[styles.rateText, { color: colors.textSecondary, fontWeight: '600' }]}>{product.reviewCount}</Text></> : null}
                </View>
              ) : null}
            </View>
          ) : undefined}
        />
        {product ? <ProductActions id={product.id} name={product.name} onSimilar={() => setSheet(true)} getPhotoRect={() => galleryRef.current?.measure() ?? Promise.resolve(null)} /> : null}
        {product ? <SimilarStrip productId={product.id} category={product.category} current={{ imageUrl: images[0] ?? hint?.imageUrl ?? null, imageKey: images.length ? undefined : hint?.imageKey }} /> : null}

        {loading ? (
          <View style={{ paddingHorizontal: GUTTER, paddingTop: 20, gap: 12 }}>
            {hint ? <Text style={{ color: colors.textPrimary, fontSize: 22, fontWeight: '700' }}>{hint.name}</Text> : <Skeleton style={{ height: 26, width: '70%' }} />}
            <Skeleton style={{ height: 30, width: '40%' }} />
            <Skeleton style={{ height: 22, width: '55%' }} />
            <Skeleton style={{ height: 140 }} />
          </View>
        ) : (
          <>
            <ProductOverview product={product} price={price} mrp={mrp} units={units} />
            {product.colours?.length ? <ColourSelector colours={product.colours} selectedId={colourId} onSelect={pickColour} /> : null}
            {sizes.length ? (
              <View onLayout={(e) => (sizeY.current = e.nativeEvent.layout.y)}>
                <SizeSelector sizes={sizes} selected={size} onSelect={(s) => { setSize(s); setSizeError(false); }} chart={product.sizeChart} modelInfo={product.modelInfo} error={sizeError && !size} />
              </View>
            ) : null}
            {product.sizeChart && sizes.length ? <SmartSizeAssistant chart={product.sizeChart} sizes={sizes} onPick={(s) => { setSize(s); setSizeError(false); }} /> : null}
            <DeliveryInformation product={product} />
            <ProductSpecifications product={product} />
            <VirtualTryOn productId={product.id} colourId={colourId} garmentImageUrl={images[0]} />
            {lower ? (
              <>
                <ProductReviews productId={product.id} />
                <CompleteTheLook productId={product.id} category={product.category} />
                <View
                  onLayout={(e) => {
                    similarY.current = e.nativeEvent.layout.y;
                    if (wantSimilar.current) {
                      wantSimilar.current = false;
                      scrollRef.current?.scrollTo({ y: Math.max(0, similarY.current - 90), animated: true });
                    }
                  }}
                >
                  <SimilarProductsGrid productId={product.id} category={product.category} subtitle="Related styles you might like" />
                </View>
                <RecentlyViewed currentId={product.id} />
                <PeopleAlsoViewed currentId={product.id} />
              </>
            ) : <Skeleton style={{ height: 220, marginHorizontal: GUTTER, marginTop: 30 }} />}
          </>
        )}
      </ScrollView>

      <ProductHeader ref={headerRef} productId={id} name={product?.name ?? hint?.name ?? ''} breadcrumb={crumb} scrolled={scrolled} />

      {toast ? (
        <Animated.View entering={FadeInDown.duration(220)} exiting={FadeOutDown.duration(180)} style={[styles.toast, elevation(theme, 2), { bottom: 52 + 16 + Math.max(insets.bottom, 12) + 18, backgroundColor: colors.surface, borderColor: toast.kind === 'error' ? colors.accent : colors.border }]} accessibilityLiveRegion="polite">
          {toast.kind === 'ok' ? <CheckCircle size={20} weight="fill" color="#FF5A00" /> : <WarningCircle size={20} color={toast.kind === 'error' ? colors.accent : colors.textSecondary} />}
          <Text style={{ color: colors.textPrimary, fontWeight: '700', flexShrink: 1 }}>{toast.text}</Text>
          {toast.retry ? <Text onPress={() => { const r = toast.retry; setToast(null); r?.(); }} style={{ color: colors.accent, fontWeight: '800' }} accessibilityRole="button">Retry</Text> : null}
          {toast.kind === 'error' ? <Text onPress={() => setToast(null)} style={{ color: colors.textMuted, fontWeight: '700' }} accessibilityRole="button">Dismiss</Text> : null}
        </Animated.View>
      ) : null}

      {previewOnly ? (
        <View style={[styles.previewOnlyBar, { backgroundColor: colors.pill, borderColor: colors.border, paddingBottom: Math.max(insets.bottom, 12) }]}>
          <Text style={[styles.previewOnlyTitle, { color: colors.textPrimary }]}>EXTERNAL PRODUCT PREVIEW</Text>
          <Text style={[styles.previewOnlyText, { color: colors.textSecondary }]}>SLICKO shopping will be available when the catalogue API is connected.</Text>
        </View>
      ) : <ProductPurchaseBar onAdd={() => purchase('add')} onBuy={() => purchase('buy')} busy={busy} soldOut={allOut} />}
      <ProductToCartAnimation ref={flightRef} />
      <SimilarSheet similar={sheet && product ? { id: product.id, name: product.name, category: product.category } : null} onClose={() => setSheet(false)} />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  previewOnlyBar: { position: 'absolute', left: 14, right: 14, bottom: 0, borderWidth: 1, borderRadius: 22, paddingTop: 13, paddingHorizontal: 16, alignItems: 'center', gap: 4 },
  previewOnlyTitle: { fontSize: 10, fontWeight: '900', letterSpacing: 1.4 },
  previewOnlyText: { fontSize: 12, textAlign: 'center', lineHeight: 17 },
  offline: { marginHorizontal: GUTTER, marginBottom: 8, paddingVertical: 8, paddingHorizontal: 12, borderRadius: 12 },
  offlineText: { color: '#fff', fontWeight: '700', fontSize: 12.5, textAlign: 'center' },
  rate: { flexDirection: 'row', alignItems: 'center', gap: 5, borderRadius: 10, borderWidth: StyleSheet.hairlineWidth * 2, paddingHorizontal: 10, paddingVertical: 5 },
  rateText: { fontSize: 13, fontWeight: '800' },
  rateDivider: { width: 1, height: 14 },
  toast: { position: 'absolute', alignSelf: 'center', maxWidth: '92%', flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 16, paddingVertical: 12, borderRadius: 22, borderWidth: 1, zIndex: 40 },
});
