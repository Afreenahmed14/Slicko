import { CloudSlash, WarningCircle, WifiSlash } from 'phosphor-react-native';

import { ApiError } from '../../services/apiClient';
import { EmptyState } from '../common/EmptyState';

/** Error state with retry. Distinguishes not-configured / offline / generic failures. */
export function LoadError({ error, onRetry, what = 'this page' }: { error: ApiError | null; onRetry: () => void; what?: string }) {
  const code = error?.code;
  if (code === 'NOT_CONFIGURED')
    return <EmptyState icon={CloudSlash} title="Not connected yet" message="Set EXPO_PUBLIC_API_BASE_URL to connect to the SLICKO backend." actionLabel="Retry" onAction={onRetry} />;
  if (code === 'OFFLINE')
    return <EmptyState icon={WifiSlash} title="You’re offline" message="Check your connection and try again." actionLabel="Retry" onAction={onRetry} />;
  return (
    <EmptyState
      icon={WarningCircle}
      title={`Couldn’t load ${what}`}
      message={code === 'TIMEOUT' ? 'The server took too long to respond.' : error?.status ? error.message : 'Something went wrong. Please try again.'}
      actionLabel="Retry"
      onAction={onRetry}
    />
  );
}
