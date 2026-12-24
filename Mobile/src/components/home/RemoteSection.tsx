import { CloudSlash, WarningCircle } from 'phosphor-react-native';
import type { Icon } from 'phosphor-react-native';
import { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import type { useRemote } from '../../hooks/useRemote';
import { GUTTER } from '../../theme/spacing';
import { EmptyState } from '../common/EmptyState';
import { Skeleton } from '../common/Skeleton';

type Props<T> = {
  state: ReturnType<typeof useRemote<T>>;
  skeletonHeight: number;
  isEmpty?: (d: T) => boolean;
  empty?: { icon: Icon; title: string; message?: string; actionLabel?: string; onAction?: () => void };
  children: (data: T) => ReactNode;
};

/** Standard loading → error(+retry) → empty → content handling for every remote section. */
export function RemoteSection<T>({ state, skeletonHeight, isEmpty, empty, children }: Props<T>) {
  const { status, data, error, retry } = state;
  if (!data) {
    if (status === 'loading') return <Skeleton style={[styles.skel, { height: skeletonHeight }]} />;
    const off = error?.code === 'NOT_CONFIGURED';
    return (
      <View style={styles.pad}>
        <EmptyState
          icon={off ? CloudSlash : WarningCircle}
          title={off ? 'Not connected yet' : 'Couldn’t load this section'}
          message={off ? 'Set EXPO_PUBLIC_API_BASE_URL to load live content.' : 'Check your connection and try again.'}
          actionLabel="Retry"
          onAction={retry}
        />
      </View>
    );
  }
  if ((isEmpty ? isEmpty(data) : Array.isArray(data) && data.length === 0) && empty) {
    return (
      <View style={styles.pad}>
        <EmptyState {...empty} />
      </View>
    );
  }
  return <>{children(data)}</>;
}

const styles = StyleSheet.create({
  skel: { marginHorizontal: GUTTER, borderRadius: 22 },
  pad: { paddingHorizontal: GUTTER },
});
