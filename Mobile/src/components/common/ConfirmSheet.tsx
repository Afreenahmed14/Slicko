import { Text, View } from 'react-native';

import { useTheme } from '../../theme/theme';
import { BottomSheet } from './BottomSheet';
import { PrimaryButton } from './PrimaryButton';

type Props = { visible: boolean; title: string; message: string; confirmLabel: string; loading?: boolean; onConfirm: () => void; onCancel: () => void };

/** Cross-platform confirm dialog (Alert buttons don't work on web). */
export function ConfirmSheet({ visible, title, message, confirmLabel, loading, onConfirm, onCancel }: Props) {
  const { colors, typography } = useTheme();
  return (
    <BottomSheet visible={visible} onClose={onCancel} title={title}>
      <Text style={[typography.body, { color: colors.textSecondary }]}>{message}</Text>
      <View style={{ flexDirection: 'row', gap: 12, marginTop: 20 }}>
        <PrimaryButton label="Cancel" variant="outline" onPress={onCancel} style={{ flex: 1 }} />
        <PrimaryButton label={confirmLabel} onPress={onConfirm} loading={loading} style={{ flex: 1 }} />
      </View>
    </BottomSheet>
  );
}
