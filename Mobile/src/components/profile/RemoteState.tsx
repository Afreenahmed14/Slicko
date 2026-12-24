import { CloudSlash } from 'phosphor-react-native';
import type { ReactNode } from 'react';
import { View } from 'react-native';

import { ApiError } from '../../services/apiClient';
import { EmptyState } from '../common/EmptyState';
import { Skeleton } from '../common/Skeleton';
import { GUTTER } from '../../theme/spacing';

type Props = { status: 'loading' | 'success' | 'error'; error: ApiError | null; retry: () => void; hasData: boolean; skeletons?: number; children: ReactNode };

/** Shared loading / error / content switch for profile pages (honest states, same wording as Home). */
export function RemoteState({ status, error, retry, hasData, skeletons = 3, children }: Props) {
  if (hasData) return <>{children}</>;
  if (status === 'loading')
    return (
      <View style={{ paddingHorizontal: GUTTER, gap: 12, marginTop: 16 }}>
        {Array.from({ length: skeletons }).map((_, i) => <Skeleton key={i} style={{ height: 120, borderRadius: 20 }} />)}
      </View>
    );
  const notConnected = error?.code === 'NOT_CONFIGURED';
  return (
    <View style={{ marginTop: 24 }}>
      <EmptyState icon={CloudSlash} title={notConnected ? 'Not connected yet' : 'Couldn’t load this'} message={notConnected ? 'This page shows your real data once the SLICKO backend is connected.' : 'Check your connection and try again.'} actionLabel="Retry" onAction={retry} />
    </View>
  );
}
