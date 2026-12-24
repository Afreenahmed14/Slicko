import { Image, ImageStyle, StyleProp, ViewStyle } from 'react-native';

import { mockBestSellers, mockLookCatalog, mockRecommendations, mockTrending } from '../../data/devMock';
import { IMG } from '../../data/images';
import { SafeImage } from '../common/SafeImage';

/** Bundled photo key for a local sample product. */
export const imageKeyFor = (id: string) => [...mockTrending, ...mockBestSellers, ...mockRecommendations, ...mockLookCatalog].find((p) => p.id === id)?.imageKey;

/** Backend/demo photo when there is one, otherwise the app's bundled photo. */
export function ProductImage({ id, uri, imageKey, style }: { id: string; uri?: string | null; imageKey?: string; style: StyleProp<ViewStyle> }) {
  const key = imageKey ?? imageKeyFor(id);
  const local = key ? IMG[key] : undefined;
  if (!uri && local) return <Image source={local} resizeMode="cover" style={style as StyleProp<ImageStyle>} />;
  return <SafeImage uri={uri} style={style} />;
}
